import { StyleSheet, Text, View } from 'react-native';
import { macroSplit, round } from '../lib/format';
import { colors } from '../lib/theme';
import type { Nutrients } from '../types';

export function MacroBar({ nutrients, height = 8 }: { nutrients: Nutrients; height?: number }) {
  const s = macroSplit(nutrients);
  return (
    <View style={[styles.bar, { height, borderRadius: height / 2 }]}>
      <View style={{ flex: s.protein, backgroundColor: colors.protein }} />
      <View style={{ flex: s.carbs, backgroundColor: colors.carbs }} />
      <View style={{ flex: s.fat, backgroundColor: colors.fat }} />
    </View>
  );
}

export function MacroStats({ nutrients, compact }: { nutrients: Nutrients; compact?: boolean }) {
  const stats = [
    { label: compact ? 'kcal' : 'Calories', value: round(nutrients.calories), unit: '', color: colors.text },
    { label: 'Protein', value: round(nutrients.protein), unit: 'g', color: colors.protein },
    { label: 'Carbs', value: round(nutrients.carbs), unit: 'g', color: colors.carbs },
    { label: 'Fat', value: round(nutrients.fat), unit: 'g', color: colors.fat },
  ];
  return (
    <View style={styles.row}>
      {stats.map((s) => (
        <View key={s.label} style={styles.stat}>
          <Text style={[styles.value, compact && styles.valueCompact, { color: s.color }]}>
            {s.value}
            <Text style={styles.unit}>{s.unit}</Text>
          </Text>
          <Text style={styles.label}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', overflow: 'hidden', backgroundColor: colors.border },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { flex: 1 },
  value: { fontSize: 22, fontWeight: '700' },
  valueCompact: { fontSize: 18 },
  unit: { fontSize: 13, fontWeight: '600', color: colors.muted },
  label: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
