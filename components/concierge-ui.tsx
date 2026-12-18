import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Activity, Category } from '../lib/activities';

export const colors = {
  cream: '#f8f5ee', paper: '#fffdf8', ink: '#25312a', muted: '#5f6b61',
  border: '#deded2', green: '#294a38', lightGreen: '#e6ecdf', rust: '#9a4932', white: '#fffdf8',
};

export type IconName = ComponentProps<typeof Feather>['name'];
export const categoryIcon: Record<Category, IconName> = { Outdoors: 'sun', Culture: 'aperture', 'Food & drink': 'coffee' };

export function Icon({ name, size = 19, color = colors.green }: { name: IconName; size?: number; color?: ComponentProps<typeof Feather>['color'] }) {
  return <Feather name={name} size={size} color={color} />;
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.page}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.body}>{subtitle}</Text> : null}
    </View>
  );
}

export function Button({ label, onPress, icon, kind = 'primary', disabled = false }: {
  label: string; onPress: () => void; icon?: IconName; kind?: 'primary' | 'secondary' | 'plain'; disabled?: boolean;
}) {
  const primary = kind === 'primary';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, primary && styles.primary, kind === 'secondary' && styles.secondary,
        (pressed || disabled) && styles.dimmed]}>
      {icon && <Icon name={icon} size={17} color={primary ? colors.white : colors.green} />}
      <Text style={[styles.buttonLabel, primary && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={[styles.chip, selected && styles.chipActive]}>
      <Text style={[styles.chipText, selected && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const positions: Record<string, readonly [number, number]> = {
  crissy: [0, 0], ferry: [1, 0], sfmoma: [0, 1], dolores: [1, 1], tartine: [0, 2],
};

export function ActivityPhoto({ activity, height }: { activity: Activity; height: number }) {
  const position = positions[activity.id];
  const [width, setWidth] = useState(0);
  const tileWidth = Math.max(width, height * 2.25);
  const tileHeight = tileWidth / 2.25;
  return (
    <View style={[styles.photo, { height }]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {position ? (
        <Image accessibilityLabel={`Illustration of ${activity.activityName}`} contentFit="fill"
          source={require('../assets/images/activities.jpg')}
          style={{ position: 'absolute', width: tileWidth * 2, height: tileHeight * 3,
            left: (width - tileWidth) / 2 - position[0] * tileWidth,
            top: (height - tileHeight) / 2 - position[1] * tileHeight }} />
      ) : (
        <Image accessibilityLabel={`Illustration of ${activity.activityName}`} contentFit="cover"
          source={require('../assets/images/palace.jpg')} style={StyleSheet.absoluteFill} />
      )}
    </View>
  );
}

export function Loading() {
  return <View style={styles.loading}><ActivityIndicator color={colors.green} accessibilityLabel="Loading" /></View>;
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  loading: { flex: 1, justifyContent: 'center', backgroundColor: colors.cream },
  scroll: { flexGrow: 1 },
  page: { width: '100%', maxWidth: 800, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 20, paddingBottom: 32, gap: 18 },
  heading: { gap: 5 },
  title: { fontSize: 37, fontWeight: '600', color: colors.ink, letterSpacing: -0.9, fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }) },
  sectionTitle: { fontSize: 23, fontWeight: '700', color: colors.ink },
  label: { fontSize: 14, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, lineHeight: 22, color: colors.muted },
  error: { color: colors.rust, fontSize: 14, lineHeight: 20 },
  button: { minHeight: 46, paddingHorizontal: 15, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 },
  buttonLabel: { fontSize: 14, fontWeight: '700', color: colors.green },
  primary: { backgroundColor: colors.green },
  primaryLabel: { color: colors.white },
  secondary: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper },
  dimmed: { opacity: 0.62 },
  chip: { minHeight: 40, paddingHorizontal: 11, paddingVertical: 8, justifyContent: 'center', borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' },
  card: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, borderRadius: 17, padding: 16, gap: 10 },
  field: { borderColor: colors.border, borderWidth: 1, backgroundColor: colors.paper, color: colors.ink, borderRadius: 11, fontSize: 16, padding: 12, minHeight: 47 },
  photo: { overflow: 'hidden', backgroundColor: colors.lightGreen },
});
