import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Meal, NewMeal, Profile } from '../types';
import type { MealRepository } from './repository';
import { SEED_MEALS, SEED_PROFILES } from './seed';

const KEY = 'nourish.local.v1';

interface Store {
  meals: Meal[];
  liked: string[];
}

/** Offline repository: seed data plus anything you post, saved on the device. */
export class LocalMealRepository implements MealRepository {
  private cache: Store | null = null;
  private me = SEED_PROFILES[0];

  private async load(): Promise<Store> {
    if (this.cache) return this.cache;
    let raw: string | null = null;
    try {
      raw = await AsyncStorage.getItem(KEY);
    } catch {
      // Storage can be unavailable (e.g. sandboxed web views); fall back to seed data in memory.
    }
    this.cache = raw ? (JSON.parse(raw) as Store) : { meals: SEED_MEALS, liked: [] };
    return this.cache;
  }

  private async save() {
    if (!this.cache) return;
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(this.cache));
    } catch {
      // Keep working in memory if storage is unavailable.
    }
  }

  private hydrate(m: Meal, liked: string[]): Meal {
    return {
      ...m,
      author: SEED_PROFILES.find((p) => p.id === m.authorId),
      likedByMe: liked.includes(m.id),
    };
  }

  async currentUser(): Promise<Profile> {
    return this.me;
  }

  async listFeed(opts: { before?: string; limit?: number } = {}): Promise<Meal[]> {
    const s = await this.load();
    const limit = opts.limit ?? 20;
    return [...s.meals]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((m) => !opts.before || m.createdAt < opts.before)
      .slice(0, limit)
      .map((m) => this.hydrate(m, s.liked));
  }

  async getMeal(id: string): Promise<Meal | null> {
    const s = await this.load();
    const m = s.meals.find((x) => x.id === id);
    return m ? this.hydrate(m, s.liked) : null;
  }

  async createMeal(input: NewMeal): Promise<Meal> {
    const s = await this.load();
    const meal: Meal = {
      ...input,
      id: `m-${Date.now()}`,
      authorId: this.me.id,
      likeCount: 0,
      commentCount: 0,
      createdAt: new Date().toISOString(),
    };
    s.meals.push(meal);
    await this.save();
    return this.hydrate(meal, s.liked);
  }

  async setLiked(mealId: string, liked: boolean): Promise<void> {
    const s = await this.load();
    const m = s.meals.find((x) => x.id === mealId);
    const was = s.liked.includes(mealId);
    if (!m || was === liked) return;
    s.liked = liked ? [...s.liked, mealId] : s.liked.filter((x) => x !== mealId);
    m.likeCount += liked ? 1 : -1;
    await this.save();
  }
}
