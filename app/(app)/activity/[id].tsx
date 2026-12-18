import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ActivityPhoto, Button, categoryIcon, Heading, Icon, Page, styles } from '../../../components/concierge-ui';
import { activities, findActivity } from '../../../lib/activities';
import { usePlans } from '../../../lib/plan-store';

export function generateStaticParams() {
  return activities.map(({ id }) => ({ id }));
}

export default function DetailedView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { current, addToCurrentPlan, addToNewPlan, removeFromPlan } = usePlans();
  const activity = findActivity(id);
  if (!activity) {
    return <Page><Heading title="Place not found" /><Button label="Browse places" onPress={() => router.dismissTo('/browse')} /></Page>;
  }
  const added = current?.data.activityIds.includes(activity.id);
  return (
    <Page>
      <View style={styles.row}><Button label="Browse" icon="arrow-left" kind="plain" onPress={() => router.dismissTo('/browse')} /></View>
      <View style={local.photo}><ActivityPhoto activity={activity} height={260} /></View>
      <View style={styles.row}><Icon name={categoryIcon[activity.activityType]} /><Text style={styles.label}>{activity.activityType} · {activity.neighborhood}</Text></View>
      <Heading title={activity.activityName} />
      <Text style={styles.body}>{activity.description}</Text>
      <View style={styles.card}>
        <View style={styles.row}><Icon name="map-pin" /><Text style={styles.body}>{activity.address}</Text></View>
        <View style={styles.row}><Icon name="clock" /><Text style={styles.body}>Suggested visit · {activity.duration} min</Text></View>
        <View style={styles.row}><Icon name="star" /><Text style={styles.body}>{activity.rating === undefined ? "Rating unavailable" : `${activity.rating.toFixed(1)} out of 5`}</Text></View>
      </View>
      {current && (added ? (
        <Button label="Remove from current plan" icon="minus" kind="secondary" onPress={() => removeFromPlan(activity)} />
      ) : (
        <Button label={`Add to ${current.data.name}`} icon="plus" onPress={() => addToCurrentPlan(activity)} />
      ))}
      <Button label="Add to a new plan" icon="plus-circle" kind={current ? 'secondary' : 'primary'} onPress={() => {
        addToNewPlan(activity);
        router.dismissTo('/create');
      }} />
      {added && <Button label="View current plan" icon="arrow-right" kind="plain" onPress={() => router.dismissTo('/create')} />}
    </Page>
  );
}

const local = StyleSheet.create({ photo: { borderRadius: 17, overflow: 'hidden' } });
