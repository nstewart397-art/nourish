import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/theme';
import type { Profile } from '../types';

export function Avatar({ profile, size = 40 }: { profile?: Profile; size?: number }) {
  const initials = (profile?.displayName ?? '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const style = { width: size, height: size, borderRadius: size / 2 };
  if (profile?.avatarUrl) return <Image source={{ uri: profile.avatarUrl }} style={style} />;
  return (
    <View style={[styles.fallback, style, profile?.role === 'coach' && { backgroundColor: '#EDE5FB' }]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }, profile?.role === 'coach' && { color: colors.coach }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.primary, fontWeight: '700' },
});
