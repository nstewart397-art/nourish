import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import type { Meal, MealItem, NewMeal, Profile } from '../types';
import type { MealRepository } from './repository';

type Row = Record<string, any>;

const toProfile = (r: Row): Profile => ({
  id: r.id,
  username: r.username,
  displayName: r.display_name,
  avatarUrl: r.avatar_url ?? undefined,
  role: r.role,
  bio: r.bio ?? undefined,
});

const toMeal = (r: Row, myLikes: Set<string>): Meal => ({
  id: r.id,
  authorId: r.author_id,
  author: r.author ? toProfile(r.author) : undefined,
  title: r.title,
  caption: r.caption ?? undefined,
  photoUrl: r.photo_url ?? undefined,
  mealType: r.meal_type,
  servings: Number(r.servings),
  nutrients: {
    calories: Number(r.calories),
    protein: Number(r.protein_g),
    carbs: Number(r.carbs_g),
    fat: Number(r.fat_g),
    fiber: r.fiber_g ?? undefined,
    sugar: r.sugar_g ?? undefined,
    micros: r.micros ?? {},
  },
  items: ((r.meal_items ?? []) as Row[])
    .sort((a, b) => a.position - b.position)
    .map((i): MealItem => ({ id: i.id, name: i.name, quantity: Number(i.quantity), unit: i.unit, nutrients: i.nutrients ?? undefined })),
  tags: r.tags ?? [],
  visibility: r.visibility,
  sourceMealId: r.source_meal_id ?? undefined,
  likeCount: r.like_count,
  commentCount: r.comment_count,
  likedByMe: myLikes.has(r.id),
  createdAt: r.created_at,
});

const SELECT = '*, author:profiles!meals_author_id_fkey(*), meal_items(*)';

/** Supabase-backed repository. Signs in anonymously until real auth is added. */
export class SupabaseMealRepository implements MealRepository {
  private sb: SupabaseClient;
  private ready: Promise<string>;

  constructor(url: string, anonKey: string) {
    this.sb = createClient(url, anonKey, {
      auth: {
        storage: AsyncStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    });
    this.ready = this.ensureUser();
  }

  private async ensureUser(): Promise<string> {
    const { data } = await this.sb.auth.getSession();
    if (data.session) return data.session.user.id;
    const { data: anon, error } = await this.sb.auth.signInAnonymously();
    if (error || !anon.user) throw error ?? new Error('Sign-in failed');
    return anon.user.id;
  }

  private async myLikes(ids: string[]): Promise<Set<string>> {
    const uid = await this.ready;
    if (!ids.length) return new Set();
    const { data } = await this.sb.from('meal_likes').select('meal_id').eq('user_id', uid).in('meal_id', ids);
    return new Set((data ?? []).map((r) => r.meal_id));
  }

  async currentUser(): Promise<Profile> {
    const uid = await this.ready;
    const { data, error } = await this.sb.from('profiles').select('*').eq('id', uid).single();
    if (error) throw error;
    return toProfile(data);
  }

  async listFeed(opts: { before?: string; limit?: number } = {}): Promise<Meal[]> {
    await this.ready;
    let q = this.sb.from('meals').select(SELECT).order('created_at', { ascending: false }).limit(opts.limit ?? 20);
    if (opts.before) q = q.lt('created_at', opts.before);
    const { data, error } = await q;
    if (error) throw error;
    const likes = await this.myLikes(data.map((r) => r.id));
    return data.map((r) => toMeal(r, likes));
  }

  async getMeal(id: string): Promise<Meal | null> {
    await this.ready;
    const { data, error } = await this.sb.from('meals').select(SELECT).eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? toMeal(data, await this.myLikes([id])) : null;
  }

  private async uploadPhoto(uid: string, localUri: string): Promise<string> {
    const blob = await (await fetch(localUri)).blob();
    const ext = blob.type.split('/')[1] ?? 'jpg';
    const path = `${uid}/${Date.now()}.${ext}`;
    const { error } = await this.sb.storage.from('meal-photos').upload(path, await blob.arrayBuffer(), {
      contentType: blob.type || 'image/jpeg',
    });
    if (error) throw error;
    return this.sb.storage.from('meal-photos').getPublicUrl(path).data.publicUrl;
  }

  async createMeal(meal: NewMeal): Promise<Meal> {
    const uid = await this.ready;
    const photoUrl = meal.photoUrl && !meal.photoUrl.startsWith('http') ? await this.uploadPhoto(uid, meal.photoUrl) : meal.photoUrl;
    const n = meal.nutrients;
    const { data, error } = await this.sb
      .from('meals')
      .insert({
        author_id: uid,
        title: meal.title,
        caption: meal.caption,
        photo_url: photoUrl,
        meal_type: meal.mealType,
        servings: meal.servings,
        calories: n.calories,
        protein_g: n.protein,
        carbs_g: n.carbs,
        fat_g: n.fat,
        fiber_g: n.fiber,
        sugar_g: n.sugar,
        micros: n.micros ?? {},
        tags: meal.tags,
        visibility: meal.visibility,
        source_meal_id: meal.sourceMealId,
      })
      .select('id')
      .single();
    if (error) throw error;
    if (meal.items.length) {
      const { error: e2 } = await this.sb.from('meal_items').insert(
        meal.items.map((i, position) => ({ meal_id: data.id, position, name: i.name, quantity: i.quantity, unit: i.unit, nutrients: i.nutrients })),
      );
      if (e2) throw e2;
    }
    return (await this.getMeal(data.id))!;
  }

  async setLiked(mealId: string, liked: boolean): Promise<void> {
    const uid = await this.ready;
    const { error } = liked
      ? await this.sb.from('meal_likes').upsert({ meal_id: mealId, user_id: uid })
      : await this.sb.from('meal_likes').delete().eq('meal_id', mealId).eq('user_id', uid);
    if (error) throw error;
  }
}
