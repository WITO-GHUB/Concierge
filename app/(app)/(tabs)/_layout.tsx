import { Tabs } from 'expo-router';
import { colors, Icon } from '../../../components/concierge-ui';

export default function PlannerTabs() {
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: colors.green, tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.border },
    }}>
      <Tabs.Screen name="browse" options={{ title: 'Browse', tabBarAccessibilityLabel: 'Browse', tabBarIcon: ({ focused }) => <Icon name="compass" color={focused ? colors.green : colors.muted} /> }} />
      <Tabs.Screen name="create" options={{ title: 'My plan', tabBarAccessibilityLabel: 'My plan', tabBarIcon: ({ focused }) => <Icon name="map" color={focused ? colors.green : colors.muted} /> }} />
      <Tabs.Screen name="history" options={{ title: 'Saved', tabBarAccessibilityLabel: 'Saved', tabBarIcon: ({ focused }) => <Icon name="bookmark" color={focused ? colors.green : colors.muted} /> }} />
    </Tabs>
  );
}
