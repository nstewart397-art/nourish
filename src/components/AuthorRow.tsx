import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/theme';
import type { Profile } from '../types';
import { Avatar } from './Avatar';

export function AuthorRow({ author, subtitle }: { author?: Profile; subtitle: string }) {
  return (
    <View style={styles.row}>
      <Avatar profile={author} />
      <View style={{ flex: 1 }}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{author?.displayName ?? 'Unknown'}</Text>
          {author?.role === 'coach' ? <Text style={styles.badge}>COACH</Text> : null}
        </View>
        <Text style={styles.sub}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  badge: { fontSize: 10, fontWeight: '800', color: colors.coach, backgroundColor: '#EDE5FB', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  sub: { fontSize: 12, color: colors.muted, marginTop: 1 },
});
