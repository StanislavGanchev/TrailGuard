import { XMLParser } from 'fast-xml-parser';

import { haversine } from './geo';
import type { ParsedRoute, RoutePoint } from './types';

// Промяна на височината под 3 m се смята за шум от GPS-а и не се брои за изкачване.
const ASCENT_THRESHOLD_M = 3;

// Точка, както е в XML: атрибутите lat и lon и елементът ele.
type XmlPoint = { lat?: unknown; lon?: unknown; ele?: unknown };

// Тези елементи винаги се четат като масиви, дори когато във файла има само един.
const ARRAY_TAGS = new Set(['trk', 'trkseg', 'trkpt', 'rte', 'rtept']);

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  isArray: (name) => ARRAY_TAGS.has(name),
});

// Частите от GPX файла, които ни трябват. Всичко е по избор, защото файлът може да е непълен.
type XmlGpx = {
  trk?: { trkseg?: { trkpt?: XmlPoint[] }[] }[];
  rte?: { rtept?: XmlPoint[] }[];
};

// Всички точки от следите (trk → trkseg → trkpt). Ако няма такива, точките от маршрута (rte → rtept).
function readXmlPoints(xml: string): XmlPoint[] {
  const gpx: XmlGpx | undefined = parser.parse(xml)?.gpx;
  if (!gpx) return [];

  const trackPoints = (gpx.trk ?? []).flatMap((trk) =>
    (trk.trkseg ?? []).flatMap((seg) => seg.trkpt ?? []),
  );
  if (trackPoints.length > 0) return trackPoints;

  return (gpx.rte ?? []).flatMap((rte) => rte.rtept ?? []);
}

// Чете текста на GPX файла. Връща точките, дължината и изкачването
// или null, ако файлът не е GPX или няма точки.
export function parseGpx(xml: string): ParsedRoute | null {
  let xmlPoints: XmlPoint[];
  try {
    xmlPoints = readXmlPoints(xml);
  } catch {
    return null;
  }

  const points: RoutePoint[] = [];
  let ascentM = 0;
  // Последната височина, спрямо която се мери промяната (за прага от 3 m).
  let refEle: number | null = null;

  for (const p of xmlPoints) {
    const lat = Number(p.lat);
    const lng = Number(p.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const prev = points[points.length - 1];
    // Точка без височина получава височината на предишната (или 0 за първата).
    const rawEle = p.ele === undefined ? NaN : Number(p.ele);
    const ele = Number.isFinite(rawEle) ? rawEle : (prev?.ele ?? 0);
    const dist = prev ? prev.dist + haversine(prev, { lat, lng }) : 0;
    points.push({ lat, lng, ele, dist });

    if (refEle === null) {
      refEle = ele;
    } else if (ele - refEle >= ASCENT_THRESHOLD_M) {
      ascentM += ele - refEle;
      refEle = ele;
    } else if (refEle - ele >= ASCENT_THRESHOLD_M) {
      refEle = ele;
    }
  }

  if (points.length === 0) return null;
  return { points, distanceM: points[points.length - 1].dist, ascentM };
}

// Прорежда трасето: пази точка само ако е поне stepM метра по трасето след
// предишната запазена. Първата и последната точка се пазят винаги.
export function thin(points: RoutePoint[], stepM = 20): RoutePoint[] {
  if (points.length <= 2) return points;

  const kept: RoutePoint[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    if (points[i].dist - kept[kept.length - 1].dist >= stepM) kept.push(points[i]);
  }
  kept.push(points[points.length - 1]);
  return kept;
}
