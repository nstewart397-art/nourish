import { Link, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { MealCard } from '../src/components/MealCard';
import { repo } from '../src/data';
import { colors } from '../src/lib/theme';
import type { Meal } from '../src/types';

export default function FeedScreen() {
  const [meals, setMeals] = useState<Meal[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [end, setEnd] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const page = await repo.listFeed({ limit: 20 });
      setMeals(page);
      setEnd(page.length < 20);
    } catch (e: any) {
      setError(e?.message ?? 'Could not load the feed');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const loadMore = async () => {
    if (!meals?.length || end || loadingMore) return;
    setLoadingMore(true);
    const page = await repo.listFeed({ before: meals[meals.length - 1].createdAt, limit: 20 });
    setMeals([...meals, ...page]);
    setEnd(page.length < 20);
    setLoadingMore(false);
  };

  const toggleLike = async (m: Meal) => {
    const liked = !m.likedByMe;
    setMeals((cur) => cur?.map((x) => (x.id === m.id ? { ...x, likedByMe: liked, likeCount: x.likeCount + (liked ? 1 : -1) } : x)) ?? null);
    try {
      await repo.setLiked(m.id, liked);
    } catch {
      load();
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/new" asChild>
              <Pressable style={styles.postBtn} accessibilityRole="button">
                <Text style={styles.postBtnText}>+ Post meal</Text>
              </Pressable>
            </Link>
          ),
        }}
      />
      {meals === null && !error ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : (
        <FlatList
          data={meals ?? []}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
          renderItem={({ item }) => <MealCard meal={item} onToggleLike={toggleLike} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>{error ?? 'No meals yet. Post your first one!'}</Text>
          }
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  postBtn: { backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, marginRight: 8 },
  postBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});
