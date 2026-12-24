import { supabase } from './supabase';

export type Participant = {
  id: string;
  bib: number; // номерът на гърдите
  fullName: string;
  emergencyPhone: string | null; // телефон за спешни случаи, не е задължителен
};

// Данните от формата: без id, защото базата го създава сама.
export type ParticipantInput = Omit<Participant, 'id'>;

type Row = { id: string; bib: number; full_name: string; emergency_phone: string | null };

const COLUMNS = 'id, bib, full_name, emergency_phone';

function toParticipant(row: Row): Participant {
  return {
    id: row.id,
    bib: row.bib,
    fullName: row.full_name,
    emergencyPhone: row.emergency_phone,
  };
}

// Празен телефон се пази като null, а не като празен текст.
function toRow(p: ParticipantInput) {
  return {
    bib: p.bib,
    full_name: p.fullName.trim(),
    emergency_phone: p.emergencyPhone?.trim() || null,
  };
}

// Участниците в състезанието, подредени по номер.
export async function listParticipants(raceId: string): Promise<Participant[]> {
  const { data, error } = await supabase
    .from('participants')
    .select(COLUMNS)
    .eq('race_id', raceId)
    .order('bib');
  if (error) throw error;
  return data.map(toParticipant);
}

// Зает номер в същото състезание дава грешка 23505 → „Този номер вече е зает.“
export async function addParticipant(raceId: string, p: ParticipantInput): Promise<void> {
  const { error } = await supabase.from('participants').insert({ race_id: raceId, ...toRow(p) });
  if (error) throw error;
}

export async function updateParticipant(id: string, p: ParticipantInput): Promise<void> {
  const { error } = await supabase.from('participants').update(toRow(p)).eq('id', id);
  if (error) throw error;
}

export async function deleteParticipant(id: string): Promise<void> {
  const { error } = await supabase.from('participants').delete().eq('id', id);
  if (error) throw error;
}
