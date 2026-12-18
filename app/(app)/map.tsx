import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Button, colors, Heading, Icon, Page, styles } from '../../components/concierge-ui';
import { usePlans } from '../../lib/plan-store';
import { formatMinutes } from '../../lib/plans';

const mapHeight = 210;
const padding = 27;

export default function MapScreen() {
  const router = useRouter();
  const { current } = usePlans();
  const [width, setWidth] = useState(0);
  const [error, setError] = useState('');
  const stops = current?.map.stops ?? [];
  const coordinates = stops.map((stop) => stop.coordinates);
  const longitudes = coordinates.map((point) => point.longitude);
  const latitudes = coordinates.map((point) => point.latitude);
  const west = Math.min(...longitudes);
  const east = Math.max(...longitudes);
  const south = Math.min(...latitudes);
  const north = Math.max(...latitudes);
  const longitudeScale = Math.cos((south + north) / 2 * Math.PI / 180);
  const scale = Math.min((width - 2 * padding) / (Math.max(east - west, 0.001) * longitudeScale),
    (mapHeight - 2 * padding) / Math.max(north - south, 0.001));
  const points = width > padding * 2 ? coordinates.map(({ latitude, longitude }) => ({
    x: width / 2 + (longitude - (west + east) / 2) * longitudeScale * scale,
    y: mapHeight / 2 - (latitude - (south + north) / 2) * scale,
  })) : [];
  const directionsUrl = current?.map.directionsUrl;

  return (
    <Page>
      <View style={styles.row}><Button label="My plan" icon="arrow-left" kind="plain" onPress={() => router.dismissTo('/create')} /></View>
      <Heading title="Route overview" subtitle={current?.data.name} />
      {current && stops.length > 0 ? (
        <>
          <View accessible accessibilityLabel="Diagram showing the relative locations of your stops in itinerary order"
            style={local.map} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
            <View style={local.north}><Icon name="navigation" size={14} /><Text style={styles.label}>N</Text></View>
            {points.slice(1).map((end, index) => {
              const start = points[index];
              const length = Math.hypot(end.x - start.x, end.y - start.y);
              const angle = Math.atan2(end.y - start.y, end.x - start.x);
              return <View key={stops[index + 1].id} style={[local.line, {
                width: length, left: (start.x + end.x - length) / 2, top: (start.y + end.y) / 2 - 1.5,
                transform: [{ rotate: `${angle}rad` }],
              }]} />;
            })}
            {points.map((point, index) => (
              <View key={stops[index].id} style={[local.pin, { left: point.x - 15, top: point.y - 15 }]}>
                <Text style={local.pinLabel}>{index + 1}</Text>
              </View>
            ))}
          </View>
          {stops.length > 1 && (
            <View style={styles.card}>
              <Text style={styles.label}>{current.miles.toFixed(1)} mi · {formatMinutes(current.travelMinutes)} estimated walking</Text>
              <Text style={styles.body}>Straight-line estimates between stops at 3 mph. Open Google Maps for street directions.</Text>
            </View>
          )}
          {stops.map((stop, index) => (
            <View key={stop.id} style={[styles.card, local.stop]}>
              <Text style={styles.label}>{index + 1}</Text>
              <View style={local.stopText}><Text style={styles.label}>{stop.activityName}</Text><Text style={styles.body}>{stop.address}</Text></View>
            </View>
          ))}
          {directionsUrl && <Button label="Open in Google Maps" icon="external-link" onPress={() => {
            void Linking.openURL(directionsUrl).catch(() => setError('Google Maps could not be opened.'));
          }} />}
          {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
        </>
      ) : <Text style={styles.body}>Add a stop to your plan to view it here.</Text>}
    </Page>
  );
}

const local = StyleSheet.create({
  map: { height: mapHeight, backgroundColor: colors.lightGreen, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  north: { position: 'absolute', top: 10, right: 12, flexDirection: 'row', gap: 4, alignItems: 'center' },
  line: { position: 'absolute', height: 3, backgroundColor: colors.rust },
  pin: { position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.paper },
  pinLabel: { color: colors.white, fontWeight: '700' },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopText: { flex: 1 },
});
