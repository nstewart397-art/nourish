import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cap, timeAgo } from '../lib/format';
import { colors, radius } from '../lib/theme';
import type { Meal } from '../types';
import { AuthorRow } from './AuthorRow';
import { MacroBar, MacroStats } from './MacroBar';
import { MealPhoto } from './MealPhoto';

export function MealCard({ meal, onToggleLike }: { meal: Meal; onToggleLike: (m: Meal) => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.pad}>
        <AuthorRow author={meal.author} subtitle={`${timeAgo(meal.createdAt)} · ${cap(meal.mealType)}`} />
      </View>
      <Link href={`/meal/${meal.id}`} asChild>
        <Pressable>
          <MealPhoto meal={meal} />
          <View style={styles.pad}>
            <Text style={styles.title}>{meal.title}</Text>
            {meal.caption ? (
              <Text style={styles.caption} numberOfLines={2}>
                {meal.caption}
              </Text>
            ) : null}
            <View style={{ marginTop: 14 }}>
              <MacroStats nutrients={meal.nutrients} compact />
            </View>
            <View style={{ marginTop: 10 }}>
              <MacroBar nutrients={meal.nutrients} />
            </View>
          </View>
        </Pressable>
      </Link>
      <View style={styles.actions}>
        <Pressable onPress={() => onToggleLike(meal)} hitSlop={8} accessibilityRole="button" accessibilityLabel={meal.likedByMe ? 'Unlike' : 'Like'}>
          <Text style={[styles.action, meal.likedByMe && { color: colors.danger }]}>
            {meal.likedByMe ? '♥' : '♡'} {meal.likeCount}
          </Text>
        </Pressable>
        <Text style={styles.action}>💬 {meal.commentCount}</Text>
        <Text style={styles.muted}>{meal.items.length} {meal.items.length === 1 ? "ingredient" : "ingredients"}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  pad: { padding: 16 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  caption: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 16, paddingBottom: 14, paddingTop: 2 },
  action: { fontSize: 15, color: colors.text, fontWeight: '600' },
  muted: { marginLeft: 'auto', fontSize: 13, color: colors.muted },
});
