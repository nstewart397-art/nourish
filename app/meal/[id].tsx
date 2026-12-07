import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AuthorRow } from '../../src/components/AuthorRow';
import { MacroBar, MacroStats } from '../../src/components/MacroBar';
import { MealPhoto } from '../../src/components/MealPhoto';
import { repo } from '../../src/data';
import { cap, macroSplit, round, timeAgo } from '../../src/lib/format';
import { colors, radius } from '../../src/lib/theme';
import { MICRONUTRIENTS, type Meal } from '../../src/types';

export default function MealDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [meal, setMeal] = useState<Meal | null | undefined>(undefined);

  useEffect(() => {
    repo.getMeal(id).then(setMeal).catch(() => setMeal(null));
  }, [id]);

  if (meal === undefined) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;
  if (meal === null) return <Text style={styles.missing}>This meal isn't available.</Text>;

  const n = meal.nutrients;
  const split = macroSplit(n);
  const micros = MICRONUTRIENTS.filter((m) => n.micros?.[m.key] != null);

  const toggleLike = async () => {
    const liked = !meal.likedByMe;
    setMeal({ ...meal, likedByMe: liked, likeCount: meal.likeCount + (liked ? 1 : -1) });
    await repo.setLiked(meal.id, liked);
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Stack.Screen options={{ title: meal.title }} />
      <MealPhoto meal={meal} height={280} radius={radius.lg} />

      <View style={styles.section}>
        <AuthorRow author={meal.author} subtitle={`${timeAgo(meal.createdAt)} · ${cap(meal.mealType)}`} />
        <Text style={styles.title}>{meal.title}</Text>
        {meal.caption ? <Text style={styles.caption}>{meal.caption}</Text> : null}
        {meal.tags.length ? (
          <View style={styles.tags}>
            {meal.tags.map((t) => (
              <Text key={t} style={styles.tag}>#{t}</Text>
            ))}
          </View>
        ) : null}
        <View style={styles.actions}>
          <Pressable onPress={toggleLike} accessibilityRole="button">
            <Text style={[styles.action, meal.likedByMe && { color: colors.danger }]}>
              {meal.likedByMe ? '♥' : '♡'} {meal.likeCount}
            </Text>
          </Pressable>
          <Text style={styles.action}>💬 {meal.commentCount}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h2}>Nutrition{meal.servings !== 1 ? ` · ${meal.servings} servings` : ''}</Text>
        <MacroStats nutrients={n} />
        <View style={{ marginVertical: 14 }}>
          <MacroBar nutrients={n} height={12} />
        </View>
        <View style={styles.legend}>
          <Legend color={colors.protein} label={`Protein ${Math.round(split.protein * 100)}%`} />
          <Legend color={colors.carbs} label={`Carbs ${Math.round(split.carbs * 100)}%`} />
          <Legend color={colors.fat} label={`Fat ${Math.round(split.fat * 100)}%`} />
        </View>
        {n.fiber != null || n.sugar != null ? (
          <View style={styles.subRow}>
            {n.fiber != null ? <Text style={styles.subStat}>Fiber {round(n.fiber)}g</Text> : null}
            {n.sugar != null ? <Text style={styles.subStat}>Sugar {round(n.sugar)}g</Text> : null}
          </View>
        ) : null}
      </View>

      {micros.length ? (
        <View style={styles.card}>
          <Text style={styles.h2}>Micronutrients</Text>
          {micros.map((m) => {
            const v = n.micros![m.key]!;
            const pct = Math.round((v / m.dailyValue) * 100);
            return (
              <View key={m.key} style={styles.microRow}>
                <Text style={styles.microLabel}>{m.label}</Text>
                <View style={styles.microTrack}>
                  <View style={[styles.microFill, { width: `${Math.min(pct, 100)}%` }]} />
                </View>
                <Text style={styles.microValue}>
                  {round(v, 1)} {m.unit} <Text style={styles.muted}>· {pct}%</Text>
                </Text>
              </View>
            );
          })}
          <Text style={[styles.muted, { marginTop: 8 }]}>% of adult daily value</Text>
        </View>
      ) : null}

      {meal.items.length ? (
        <View style={styles.card}>
          <Text style={styles.h2}>Ingredients</Text>
          {meal.items.map((i) => (
            <View key={i.id} style={styles.itemRow}>
              <Text style={styles.itemName}>{i.name}</Text>
              <Text style={styles.muted}>
                {i.quantity} {i.unit}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 14, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  missing: { textAlign: 'center', marginTop: 40, color: colors.muted },
  section: { paddingHorizontal: 4, gap: 8 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 6 },
  caption: { fontSize: 15, color: colors.text, lineHeight: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { color: colors.primary, backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, fontSize: 13, overflow: 'hidden' },
  actions: { flexDirection: 'row', gap: 20, marginTop: 4 },
  action: { fontSize: 16, fontWeight: '600', color: colors.text },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.border },
  h2: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 },
  legend: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  subRow: { flexDirection: 'row', gap: 16, marginTop: 12 },
  subStat: { fontSize: 14, color: colors.text, fontWeight: '600' },
  microRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  microLabel: { width: 96, fontSize: 14, color: colors.text },
  microTrack: { flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  microFill: { height: '100%', backgroundColor: colors.primary },
  microValue: { width: 120, textAlign: 'right', fontSize: 13, color: colors.text },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  itemName: { fontSize: 15, color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
});
