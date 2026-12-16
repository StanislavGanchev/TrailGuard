import { thin } from '@/gpx/parse';
import type { RoutePoint } from '@/gpx/types';

import { supabase } from './supabase';

// Ред от списъка „Моите състезания“: без трасето, за да е лек.
export type RaceSummary = {
  id: string;
  name: string;
  raceDate: string; // ГГГГ-ММ-ДД
  status: 'active' | 'finished';
  distanceM: number;
  ascentM: number;
};

// Цялото състезание с точките на трасето.
export type Race = RaceSummary & { route: RoutePoint[] };

export type NewRace = {
  name: string;
  raceDate: string;
  points: RoutePoint[];
  distanceM: number;
  ascentM: number;
};

// Една точка в колоната route: [lng, lat, ele, dist]. Редът lng, lat е като в Mapbox и GeoJSON.
type RouteTuple = [number, number, number, number];

const SUMMARY_COLUMNS = 'id, name, race_date, status, distance_m, ascent_m';

type SummaryRow = {
  id: string;
  name: string;
  race_date: string;
  status: 'active' | 'finished';
  distance_m: number;
  ascent_m: number;
};

function toSummary(row: SummaryRow): RaceSummary {
  return {
    id: row.id,
    name: row.name,
    raceDate: row.race_date,
    status: row.status,
    distanceM: row.distance_m,
    ascentM: row.ascent_m,
  };
}

// Закръгляне до n знака след десетичната запетая. 6 знака за координатите са около 10 cm.
const round = (value: number, digits: number): number => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

// Състезанията на влезлия организатор, най-новите първи.
// Правата в базата (RLS) връщат само неговите, затова тук няма филтър по owner_id.
export async function listRaces(): Promise<RaceSummary[]> {
  const { data, error } = await supabase
    .from('races')
    .select(SUMMARY_COLUMNS)
    .order('race_date', { ascending: false });
  if (error) throw error;
  return data.map(toSummary);
}

export async function getRace(id: string): Promise<Race> {
  const { data, error } = await supabase
    .from('races')
    .select(`${SUMMARY_COLUMNS}, route`)
    .eq('id', id)
    .single();
  if (error) throw error;
  const route = (data.route as RouteTuple[]).map(([lng, lat, ele, dist]) => ({
    lat,
    lng,
    ele,
    dist,
  }));
  return { ...toSummary(data), route };
}

// Създава състезанието и връща неговото id. Трасето се прорежда през 20 m,
// а дължината и изкачването идват от всички точки (смятат се преди прореждането).
export async function createRace(race: NewRace): Promise<string> {
  const route: RouteTuple[] = thin(race.points).map((p) => [
    round(p.lng, 6),
    round(p.lat, 6),
    Math.round(p.ele),
    Math.round(p.dist),
  ]);
  const { data, error } = await supabase
    .from('races')
    .insert({
      name: race.name.trim(),
      race_date: race.raceDate,
      route,
      distance_m: Math.round(race.distanceM),
      ascent_m: Math.round(race.ascentM),
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

// Базата трие сама пунктовете, участниците и отчитанията (on delete cascade).
export async function deleteRace(id: string): Promise<void> {
  const { error } = await supabase.from('races').delete().eq('id', id);
  if (error) throw error;
}
