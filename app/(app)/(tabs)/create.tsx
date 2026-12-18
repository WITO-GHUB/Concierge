import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Chip, colors, Heading, Icon, Page, styles } from '../../../components/concierge-ui';
import { activities, categories, type Category } from '../../../lib/activities';
import { usePlans } from '../../../lib/plan-store';
import { formatMinutes, randomizePlan } from '../../../lib/plans';

type Mode = 'new' | 'randomize' | undefined;

export default function CreatePlan() {
  const router = useRouter();
  const { current, createPlan, removeFromPlan, replaceStops } = usePlans();
  const [mode, setMode] = useState<Mode>();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<Category>();
  const [count, setCount] = useState(2);
  const [feedback, setFeedback] = useState('');
  const maxStops = activities.filter((activity) => !category || activity.activityType === category).length;
  const showForm = !current || mode === 'new';

  function openForm(nextMode: Mode) {
    setFeedback('');
    setCategory(undefined);
    setCount(2);
    if (nextMode === 'new') {
      setName('');
      setDate('');
    }
    setMode(nextMode);
  }

  function saveNew(useSuggestions: boolean) {
    const outingDate = date.trim();
    if (outingDate) {
      const parsed = new Date(`${outingDate}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(outingDate) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== outingDate) {
        setFeedback('Enter a valid date in YYYY-MM-DD format.');
        return;
      }
    }
    createPlan(name, outingDate, useSuggestions ? randomizePlan(category, count) : []);
    setMode(undefined);
    setFeedback('');
  }

  async function sharePlan() {
    if (!current) return;
    const message = current.shareText();
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare({ text: message }))) {
          await navigator.share({ title: current.data.name, text: message });
        } else {
          await navigator.clipboard.writeText(message);
          setFeedback('Itinerary copied to the clipboard.');
        }
      } else {
        await Share.share({ message, title: current.data.name });
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setFeedback('Sharing was unavailable. You can copy the itinerary below.');
    }
  }

  const picks = (
    <View style={styles.card}>
      <Text style={styles.label}>Activity type</Text>
      <View style={styles.row}>
        <Chip label="Any type" selected={!category} onPress={() => setCategory(undefined)} />
        {categories.map((item) => (
          <Chip key={item} label={item} selected={category === item} onPress={() => {
            setCategory(item);
            setCount(Math.min(count, activities.filter((activity) => activity.activityType === item).length));
          }} />
        ))}
      </View>
      <Text style={styles.label}>Number of stops</Text>
      <View style={styles.row}>
        {Array.from({ length: Math.min(3, maxStops) }, (_, index) => index + 1).map((size) => (
          <Chip key={size} label={String(size)} selected={count === size} onPress={() => setCount(size)} />
        ))}
      </View>
    </View>
  );

  return (
    <Page>
      <Heading title={showForm ? 'Create a plan' : current.data.name} subtitle={showForm
        ? 'Start with your own picks or let Concierge suggest a few stops.'
        : current.data.date || 'Your stops for this outing'} />
      {showForm ? (
        <>
          <View style={styles.card}>
            <Text style={styles.label}>Plan name</Text>
            <TextInput accessibilityLabel="Plan name" value={name} onChangeText={setName} style={styles.field}
              placeholder="e.g. Saturday in the city" placeholderTextColor={colors.muted} maxLength={70} />
            <Text style={styles.label}>Date (optional)</Text>
            <TextInput accessibilityLabel="Date" value={date} onChangeText={setDate} style={styles.field}
              placeholder="YYYY-MM-DD" placeholderTextColor={colors.muted} maxLength={10} />
          </View>
          {picks}
          <Button label="Surprise me" icon="shuffle" onPress={() => saveNew(true)} />
          <Button label="Create empty plan" icon="plus" kind="secondary" onPress={() => saveNew(false)} />
          {current && <Button label="Cancel" kind="plain" onPress={() => openForm(undefined)} />}
        </>
      ) : (
        <>
          <View style={styles.row}>
            <Button label="New plan" icon="plus" kind="secondary" onPress={() => openForm('new')} />
            <Button label="Randomize" icon="shuffle" kind="secondary" onPress={() => openForm(mode === 'randomize' ? undefined : 'randomize')} />
          </View>
          {mode === 'randomize' && <>{picks}<Button label={current.numEvents ? 'Replace stops' : 'Add suggested stops'} icon="shuffle" onPress={() => {
            replaceStops(randomizePlan(category, count));
            setMode(undefined);
          }} /></>}
          <View style={local.summary}>
            <Text style={local.summaryText}>{current.numEvents} {current.numEvents === 1 ? 'stop' : 'stops'}</Text>
            <Text style={local.summaryText}>{formatMinutes(current.eta)} est. total</Text>
          </View>
          {current.activities.map((activity, index) => (
            <View key={activity.id} style={[styles.card, local.stop]}>
              <View style={local.number}><Text style={styles.label}>{index + 1}</Text></View>
              <Pressable accessibilityRole="button" style={local.stopText}
                onPress={() => router.push({ pathname: '/activity/[id]', params: { id: activity.id } })}>
                <Text style={styles.label}>{activity.activityName}</Text>
                <Text style={styles.body}>{activity.neighborhood} · {activity.duration} min</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${activity.activityName}`} hitSlop={8} onPress={() => removeFromPlan(activity)}>
                <Icon name="x" />
              </Pressable>
            </View>
          ))}
          {!current.numEvents && <Text style={styles.body}>Add places from Browse or try a random itinerary.</Text>}
          <Button label="Browse places" icon="compass" kind="secondary" onPress={() => router.navigate('/browse')} />
          {current.numEvents > 0 && (
            <View style={styles.row}>
              <Button label="View map" icon="map-pin" onPress={() => router.push('/map')} />
              <Button label="Share plan" icon="share-2" kind="secondary" onPress={() => void sharePlan()} />
            </View>
          )}
        </>
      )}
      {feedback ? <Text accessibilityLiveRegion="polite" style={styles.body}>{feedback}</Text> : null}
      {feedback.startsWith('Sharing was unavailable') && current && <Text selectable style={styles.body}>{current.shareText()}</Text>}
    </Page>
  );
}

const local = StyleSheet.create({
  summary: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, borderRadius: 13, backgroundColor: colors.lightGreen, padding: 14 },
  summaryText: { color: colors.green, fontWeight: '700', fontSize: 14 },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  number: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.lightGreen },
  stopText: { flex: 1 },
});
