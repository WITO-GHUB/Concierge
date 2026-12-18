import { Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Loading, Page, styles } from '../../components/concierge-ui';
import { useAuth } from '../../lib/auth';
import { PlanProvider, usePlans } from '../../lib/plan-store';

export const unstable_settings = { anchor: '(tabs)' };

function PlannerStack() {
  const { ready, storageError } = usePlans();
  const { signOut } = useAuth();
  if (!ready) {
    return storageError ? (
      <Page>
        <Text accessibilityRole="alert" style={styles.error}>{storageError}</Text>
        <Button label="Return to welcome" onPress={() => void signOut().catch(() => undefined)} />
      </Page>
    ) : <Loading />;
  }
  return (
    <View style={{ flex: 1 }}>
      {storageError ? <Text accessibilityRole="alert" style={[styles.error, { padding: 10 }]}>{storageError}</Text> : null}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="activity/[id]" />
        <Stack.Screen name="map" />
      </Stack>
    </View>
  );
}

export default function AppLayout() {
  const { ready, owner } = useAuth();
  if (!ready || !owner) return <Loading />;
  return <PlanProvider key={owner} owner={owner}><PlannerStack /></PlanProvider>;
}
