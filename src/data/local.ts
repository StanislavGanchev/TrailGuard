import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

// Локалната база в телефона на доброволеца. Работи без интернет и остава след рестарт.

// Пунктът, в който е доброволецът.
export type LocalCheckpoint = {
  id: string;
  raceId: string;
  name: string;
  raceName: string;
};

// Участник, свален от сървъра при вход в пункта.
export type LocalParticipant = {
  bib: number; // номерът на гърдите
  fullName: string;
  emergencyPhone: string | null; // телефон за спешни случаи, не е задължителен
};

export type PassageKind = 'pass' | 'dnf'; // „Мина“ или „Отпадна“

export type NewPassage = {
  id: string; // създава се в телефона, преди да има връзка със сървъра
  checkpointId: string;
  bib: number;
  kind: PassageKind;
  recordedAt: string; // ISO час на телефона при отчитането
};

// pending: чака изпращане; sent: приет от сървъра; duplicate: вече отчетен от друг телефон.
export type Passage = NewPassage & { status: 'pending' | 'sent' | 'duplicate' };

// За списъка на екрана: и името на бегача, или null, ако номерът не е в списъка.
export type RecentPassage = Passage & { fullName: string | null };

export type PassageResult = { id: string; status: 'sent' | 'duplicate' };

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS checkpoint (
    id TEXT PRIMARY KEY NOT NULL,
    race_id TEXT NOT NULL,
    name TEXT NOT NULL,
    race_name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS participant (
    bib INTEGER PRIMARY KEY NOT NULL,
    full_name TEXT NOT NULL,
    emergency_phone TEXT
  );
  CREATE TABLE IF NOT EXISTS outbox (
    id TEXT PRIMARY KEY NOT NULL,
    checkpoint_id TEXT NOT NULL,
    bib INTEGER NOT NULL,
    kind TEXT NOT NULL,
    recorded_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
  );
`;

// AS превръща имената на колоните в имената от типа Passage.
const PASSAGE_COLUMNS =
  'o.id, o.checkpoint_id AS checkpointId, o.bib, o.kind, o.recorded_at AS recordedAt, o.status';

async function openDb(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('trailguard.db');
  await db.execAsync(SCHEMA);
  return db;
}

let dbPromise: Promise<SQLiteDatabase> | null = null;

// Отваря базата само първия път. Ако отварянето се провали, следващото извикване опитва пак.
function getDb(): Promise<SQLiteDatabase> {
  dbPromise ??= openDb().catch((e) => {
    dbPromise = null;
    throw e;
  });
  return dbPromise;
}

// --- Пунктът ---

// В таблицата има най-много един ред, затова старият пункт се маха.
export async function saveCheckpoint(cp: LocalCheckpoint): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM checkpoint');
    await db.runAsync(
      'INSERT INTO checkpoint (id, race_id, name, race_name) VALUES (?, ?, ?, ?)',
      cp.id,
      cp.raceId,
      cp.name,
      cp.raceName,
    );
  });
}

export async function getCheckpoint(): Promise<LocalCheckpoint | null> {
  const db = await getDb();
  return db.getFirstAsync<LocalCheckpoint>(
    'SELECT id, race_id AS raceId, name, race_name AS raceName FROM checkpoint',
  );
}

// При излизане от пункта се трият и участниците, за да не остават чужди телефони
// в телефона на доброволеца. Отчитанията (outbox) не се пипат.
export async function clearCheckpoint(): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM participant');
    await db.runAsync('DELETE FROM checkpoint');
  });
}

// --- Участниците ---

// Заменя целия списък. Ако нещо се провали по средата, остава старият списък.
export async function saveParticipants(participants: LocalParticipant[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM participant');
    for (const p of participants) {
      await db.runAsync(
        'INSERT INTO participant (bib, full_name, emergency_phone) VALUES (?, ?, ?)',
        p.bib,
        p.fullName,
        p.emergencyPhone,
      );
    }
  });
}

export async function findParticipant(bib: number): Promise<LocalParticipant | null> {
  const db = await getDb();
  return db.getFirstAsync<LocalParticipant>(
    `SELECT bib, full_name AS fullName, emergency_phone AS emergencyPhone
     FROM participant WHERE bib = ?`,
    bib,
  );
}

// --- Отчитанията ---

// Когато тази функция приключи, записът вече е на диска. Нов запис винаги е 'pending'.
export async function addPassage(p: NewPassage): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO outbox (id, checkpoint_id, bib, kind, recorded_at) VALUES (?, ?, ?, ?, ?)',
    p.id,
    p.checkpointId,
    p.bib,
    p.kind,
    p.recordedAt,
  );
}

// Последните отчитания в текущия пункт, най-новите първи.
// rowid е поредният номер на реда, затова редът не зависи от часовника на телефона.
export async function listRecent(limit: number): Promise<RecentPassage[]> {
  const db = await getDb();
  return db.getAllAsync<RecentPassage>(
    `SELECT ${PASSAGE_COLUMNS}, p.full_name AS fullName
     FROM outbox o
     JOIN checkpoint c ON c.id = o.checkpoint_id
     LEFT JOIN participant p ON p.bib = o.bib
     ORDER BY o.rowid DESC LIMIT ?`,
    limit,
  );
}

// Чакащите записи от всички пунктове, най-старите първи. Най-много 50 наведнъж (точка 4.1).
export async function listPending(): Promise<Passage[]> {
  const db = await getDb();
  return db.getAllAsync<Passage>(
    `SELECT ${PASSAGE_COLUMNS} FROM outbox o
     WHERE o.status = 'pending' ORDER BY o.rowid LIMIT 50`,
  );
}

// Отбелязва отговора на сървъра. Нарочно е без транзакция: ако нещо прекъсне по средата,
// останалите записи са още 'pending' и просто се пращат пак. А отчитане, направено
// в същия момент, не може да бъде върнато назад заедно с обща транзакция.
export async function markResults(results: PassageResult[]): Promise<void> {
  const db = await getDb();
  for (const r of results) {
    await db.runAsync('UPDATE outbox SET status = ? WHERE id = ?', r.status, r.id);
  }
}

// Трие само неизпратен запис. Връща false, ако записът вече е изпратен.
export async function deletePassage(id: string): Promise<boolean> {
  const db = await getDb();
  const result = await db.runAsync("DELETE FROM outbox WHERE id = ? AND status = 'pending'", id);
  return result.changes > 0;
}

export async function countPending(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>(
    "SELECT COUNT(*) AS n FROM outbox WHERE status = 'pending'",
  );
  return row?.n ?? 0;
}

// Дали този номер вече е отчетен със същия вид в текущия пункт.
export async function findPassage(bib: number, kind: PassageKind): Promise<Passage | null> {
  const db = await getDb();
  return db.getFirstAsync<Passage>(
    `SELECT ${PASSAGE_COLUMNS} FROM outbox o
     JOIN checkpoint c ON c.id = o.checkpoint_id
     WHERE o.bib = ? AND o.kind = ?`,
    bib,
    kind,
  );
}
