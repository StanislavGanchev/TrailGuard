import { clearCheckpoint, saveCheckpoint, saveParticipants } from './local';
import { supabase } from './supabase';

// Вход на доброволец в пункт с 6-цифрения код. Иска интернет само този път:
// накрая пунктът и участниците са в телефона.
export async function joinWithCode(code: string): Promise<void> {
  // Анонимен вход само ако няма сесия, за да остане доброволецът същият потребител.
  const { data: auth } = await supabase.auth.getSession();
  if (!auth.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
  }

  // Грешен код дава грешка P0002 → „Грешен код на пункта.“
  const { data: joined, error: joinError } = await supabase.rpc('join_checkpoint', { code });
  if (joinError) throw joinError;
  const checkpoint = joined[0];
  if (checkpoint.race_status === 'finished') {
    throw Object.assign(new Error('race finished'), { code: 'race_finished' });
  }

  const { data: participants, error: listError } = await supabase.rpc('volunteer_participants', {
    p_checkpoint: checkpoint.checkpoint_id,
  });
  if (listError) throw listError;

  // Пунктът се записва последен: щом го има в телефона, значи и участниците са там.
  await saveParticipants(
    participants.map((p) => ({
      bib: p.bib,
      fullName: p.full_name,
      emergencyPhone: p.emergency_phone,
    })),
  );
  await saveCheckpoint({
    id: checkpoint.checkpoint_id,
    raceId: checkpoint.race_id,
    name: checkpoint.checkpoint_name,
    raceName: checkpoint.race_name,
  });
}

// Излизане от пункта: трие пункта и участниците от телефона. Отчитанията остават,
// а сесията се пази, за да могат неизпратените да се изпратят по-късно.
export async function leaveCheckpoint(): Promise<void> {
  await clearCheckpoint();
}
