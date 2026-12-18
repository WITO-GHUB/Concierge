import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActivityPhoto, categoryIcon, Chip, colors, Heading, Icon, Page, styles } from '../../../components/concierge-ui';
import { activities, categories, type Activity, type Category } from '../../../lib/activities';
import { usePlans } from '../../../lib/plan-store';

export default function Browse() {
  const router = useRouter();
  const { current, addToCurrentPlan, removeFromPlan } = usePlans();
  const planLabel = current ? `${current.numEvents} ${current.numEvents === 1 ? 'stop' : 'stops'}` : 'My plan';
  const [category, setCategory] = useState<Category | undefined>();
  const [search, setSearch] = useState('');
  const query = search.toLowerCase().trim();
  const matches = activities.filter((activity) => (!category || activity.activityType === category) &&
    [activity.activityName, activity.activityType, activity.neighborhood, activity.address].some((text) => text.toLowerCase().includes(query)));
  const featured = !category && !query ? matches[0] : undefined;
  const results = featured ? matches.slice(1) : matches;

  function enterDetailedView(activity: Activity) {
    router.push({ pathname: '/activity/[id]', params: { id: activity.id } });
  }

  return (
    <Page>
      <View style={local.top}>
        <View style={styles.row}><Icon name="map-pin" size={17} /><Text style={styles.label}>San Francisco, CA</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={planLabel} onPress={() => router.navigate('/create')} style={local.planLink}>
          <Icon name="bookmark" size={15} /><Text style={styles.label}>{planLabel}</Text>
        </Pressable>
      </View>
      <Heading title="Explore the city" subtitle="Find a place you’d like to go and add it to your outing." />
      <View style={local.search}><Icon name="search" /><TextInput accessibilityLabel="Search activities" value={search}
        onChangeText={setSearch} placeholder="Search places or neighborhoods" placeholderTextColor={colors.muted} style={local.searchInput} /></View>
      <View style={styles.row}>
        <Chip label="All places" selected={!category} onPress={() => setCategory(undefined)} />
        {categories.map((item) => <Chip key={item} label={item} selected={item === category} onPress={() => setCategory(item)} />)}
      </View>
      {featured && (
        <Pressable accessibilityRole="button" accessibilityLabel={`View ${featured.activityName}`} onPress={() => enterDetailedView(featured)} style={local.feature}>
          <ActivityPhoto activity={featured} height={240} />
          <View style={local.featureCaption}>
            <View style={local.featureText}>
              <Text style={local.featureType}>{featured.activityType} · {featured.neighborhood}</Text>
              <Text style={local.featureName}>{featured.activityName}</Text>
            </View>
            <View style={local.arrow}><Icon name="arrow-up-right" size={20} /></View>
          </View>
        </Pressable>
      )}
      <Text accessibilityRole="header" style={styles.sectionTitle}>{featured ? 'More places to explore' : 'Places'}</Text>
      {results.length === 0 && <Text style={styles.body}>No places match your search.</Text>}
      <View style={local.list}>
        {results.map((activity) => {
          const added = current?.data.activityIds.includes(activity.id);
          return (
            <View key={activity.id} style={local.card}>
              <Pressable accessibilityRole="button" accessibilityLabel={`View ${activity.activityName}`} onPress={() => enterDetailedView(activity)} style={local.cardTarget}>
                <View style={local.thumbnail}><ActivityPhoto activity={activity} height={64} /></View>
                <View style={local.cardCopy}>
                  <Text style={styles.label}>{activity.activityName}</Text>
                  <View style={local.meta}><Icon name={categoryIcon[activity.activityType]} size={13} /><Text style={local.metaText}>{activity.neighborhood} · {activity.duration} min</Text></View>
                </View>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`${added ? 'Remove' : 'Add'} ${activity.activityName} ${added ? 'from' : 'to'} current plan`}
                onPress={() => added ? removeFromPlan(activity) : addToCurrentPlan(activity)} style={local.quickAdd}>
                <Icon name={added ? 'check' : 'plus'} />
              </Pressable>
            </View>
          );
        })}
      </View>
    </Page>
  );
}

const local = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  planLink: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10, borderRadius: 20, backgroundColor: colors.lightGreen },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13, backgroundColor: colors.paper, borderColor: colors.border, borderWidth: 1, borderRadius: 12 },
  searchInput: { flex: 1, minHeight: 48, paddingVertical: 8, color: colors.ink, fontSize: 15 },
  feature: { backgroundColor: colors.green, borderRadius: 18, overflow: 'hidden' },
  featureCaption: { padding: 15, gap: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featureText: { flex: 1, gap: 4 },
  featureType: { color: '#d6e1ce', fontSize: 13 },
  featureName: { color: colors.white, fontSize: 24, fontWeight: '700' },
  arrow: { width: 37, height: 37, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  list: { gap: 9 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper, borderRadius: 14 },
  cardTarget: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbnail: { width: 77, borderRadius: 9, overflow: 'hidden' },
  cardCopy: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { flex: 1, color: colors.muted, fontSize: 12 },
  quickAdd: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lightGreen },
});
