import { supabase } from './supabase';

export type Checkpoint = {
  id: string;
  name: string;
  orderIndex: number; // 1, 2, 3 … от старта към финала
  distanceM: number; // километърът на пункта, в метри от старта
  lat: number;
  lng: number;
  isFinish: boolean;
  joinCode: string; // 6-цифреният код, който базата създава сама (1.7)
};

export type NewCheckpoint = Omit<Checkpoint, 'id' | 'joinCode'> & { raceId: string };

type Row = {
  id: string;
  name: string;
  order_index: number;
  distance_m: number;
  lat: number;
  lng: number;
  is_finish: boolean;
  join_code: string;
};

const COLUMNS = 'id, name, order_index, distance_m, lat, lng, is_finish, join_code';

function toCheckpoint(row: Row): Checkpoint {
  return {
    id: row.id,
    name: row.name,
    orderIndex: row.order_index,
    distanceM: row.distance_m,
    lat: row.lat,
    lng: row.lng,
    isFinish: row.is_finish,
    joinCode: row.join_code,
  };
}

// Пунктовете на състезанието по ред от старта към финала.
export async function listCheckpoints(raceId: string): Promise<Checkpoint[]> {
  const { data, error } = await supabase
    .from('checkpoints')
    .select(COLUMNS)
    .eq('race_id', raceId)
    .order('order_index');
  if (error) throw error;
  return data.map(toCheckpoint);
}

export async function addCheckpoint(cp: NewCheckpoint): Promise<Checkpoint> {
  const { data, error } = await supabase
    .from('checkpoints')
    .insert({
      race_id: cp.raceId,
      name: cp.name,
      order_index: cp.orderIndex,
      distance_m: Math.round(cp.distanceM),
      lat: cp.lat,
      lng: cp.lng,
      is_finish: cp.isFinish,
    })
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return toCheckpoint(data);
}

export async function renameCheckpoint(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('checkpoints').update({ name: name.trim() }).eq('id', id);
  if (error) throw error;
}

// Базата трие сама и отчитанията в този пункт (on delete cascade).
export async function deleteCheckpoint(id: string): Promise<void> {
  const { error } = await supabase.from('checkpoints').delete().eq('id', id);
  if (error) throw error;
}
