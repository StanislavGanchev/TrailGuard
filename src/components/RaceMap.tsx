import Mapbox, {
  Camera,
  CircleLayer,
  LineLayer,
  MapView,
  ShapeSource,
  SymbolLayer,
} from '@rnmapbox/maps';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { RoutePoint } from '@/gpx/types';

import { colors } from './theme';

// Публичният токен (pk.…) от .env. Без него картата остава празна.
Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '');

// Точка от картата, която се показва като кръгче с име (пункт).
export type MapMarker = { id: string; name: string; lat: number; lng: number };

type Props = {
  route: RoutePoint[];
  markers: MapMarker[];
  // Докосване на картата: дава мястото като { lat, lng }. Ползва се за пунктовете (1.5).
  onPress?: (place: { lat: number; lng: number }) => void;
};

// Отстъп около трасето, за да не опира в ръба на екрана (в пиксели).
const PADDING = 40;

// Карта Outdoors с трасето като линия и пунктовете като кръгчета с име (точка 1.4).
export function RaceMap({ route, markers, onPress }: Props) {
  // GeoJSON линия от точките на трасето. Mapbox иска [дължина, ширина].
  const line = useMemo<GeoJSON.Feature<GeoJSON.LineString>>(
    () => ({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: route.map((p) => [p.lng, p.lat]) },
    }),
    [route],
  );

  // GeoJSON точки за пунктовете. Името е в properties, за да го покаже SymbolLayer.
  const points = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(
    () => ({
      type: 'FeatureCollection',
      features: markers.map((m) => ({
        type: 'Feature',
        id: m.id,
        properties: { name: m.name },
        geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
      })),
    }),
    [markers],
  );

  // Най-малкият правоъгълник, който побира цялото трасе: югозапад (sw) и североизток (ne).
  const bounds = useMemo(() => {
    const lngs = route.map((p) => p.lng);
    const lats = route.map((p) => p.lat);
    return {
      sw: [Math.min(...lngs), Math.min(...lats)],
      ne: [Math.max(...lngs), Math.max(...lats)],
    };
  }, [route]);

  return (
    <MapView
      style={styles.map}
      styleURL={Mapbox.StyleURL.Outdoors}
      scaleBarEnabled={false}
      onPress={(feature) => {
        const [lng, lat] = feature.geometry.coordinates;
        onPress?.({ lat, lng });
      }}
    >
      <Camera
        bounds={bounds}
        padding={{
          paddingTop: PADDING,
          paddingBottom: PADDING,
          paddingLeft: PADDING,
          paddingRight: PADDING,
        }}
        animationDuration={0}
      />

      <ShapeSource id="route" shape={line}>
        {/* Бял кант под линията, за да се вижда и върху зелените гори на картата. */}
        <LineLayer
          id="route-casing"
          style={{ lineColor: colors.onPrimary, lineWidth: 7, lineJoin: 'round', lineCap: 'round' }}
        />
        <LineLayer
          id="route-line"
          style={{ lineColor: colors.primary, lineWidth: 4, lineJoin: 'round', lineCap: 'round' }}
        />
      </ShapeSource>

      <ShapeSource id="checkpoints" shape={points}>
        <CircleLayer
          id="checkpoint-circle"
          style={{
            circleRadius: 8,
            circleColor: colors.secondary,
            circleStrokeColor: colors.primary,
            circleStrokeWidth: 3,
          }}
        />
        <SymbolLayer
          id="checkpoint-name"
          style={{
            textField: ['get', 'name'],
            textSize: 16,
            textColor: colors.text,
            textHaloColor: colors.onPrimary,
            textHaloWidth: 2,
            textOffset: [0, 1.4],
            textAnchor: 'top',
          }}
        />
      </ShapeSource>
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
});
