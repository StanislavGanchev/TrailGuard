// Една точка от трасето.
// lat и lng са географската ширина и дължина в градуси, ele е надморската височина
// в метри, а dist е разстоянието от старта по трасето в метри.
export type RoutePoint = { lat: number; lng: number; ele: number; dist: number };

// Резултатът от четенето на GPX файл.
export type ParsedRoute = {
  points: RoutePoint[];
  // Дължината на трасето в метри.
  distanceM: number;
  // Общото изкачване в метри.
  ascentM: number;
};
