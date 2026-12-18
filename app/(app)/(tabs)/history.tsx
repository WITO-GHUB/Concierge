import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Heading, Icon, Page, styles } from '../../../components/concierge-ui';
import { useAuth } from '../../../lib/auth';
import { usePlans } from '../../../lib/plan-store';

export default function History() {
  const { plans, current, selectPlan } = usePlans();
  const { owner, signOut } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  return (
    <Page>
      <Heading title="Saved plans" subtitle="Open a previous outing or pick up where you left off." />
      {plans.length === 0 && <Text style={styles.body}>Your saved outings will appear here.</Text>}
      {plans.map((plan) => (
        <Pressable key={plan.data.id} accessibilityRole="button" style={[styles.card, local.entry]} onPress={() => {
          selectPlan(plan.data.id);
          router.navigate('/create');
        }}>
          <Icon name="bookmark" />
          <View style={local.entryText}>
            <Text style={styles.label}>{plan.data.name}</Text>
            <Text style={styles.body}>{plan.numEvents} {plan.numEvents === 1 ? 'stop' : 'stops'}{plan.data.date ? ` · ${plan.data.date}` : ''}
              {plan.data.id === current?.data.id ? ' · Current plan' : ''}</Text>
          </View>
          <Icon name="chevron-right" />
        </Pressable>
      ))}
      {plans.length === 0 && <Button label="Create a plan" onPress={() => router.navigate('/create')} />}
      <Button label={owner === 'guest' ? 'Return to welcome' : 'Log out'} icon="log-out" kind="plain"
        onPress={() => void signOut().catch(() => setError('Could not sign out. Try again.'))} />
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
    </Page>
  );
}

const local = StyleSheet.create({
  entry: { flexDirection: 'row', alignItems: 'center' },
  entryText: { flex: 1 },
});
