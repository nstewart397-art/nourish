import type { Meal, NewMeal, Profile } from '../types';

/**
 * Everything the UI needs from the backend. There are two implementations:
 * a local one (device storage + seed data, works with no account) and a
 * Supabase one, picked automatically when Supabase env vars are set.
 */
export interface MealRepository {
  currentUser(): Promise<Profile>;
  listFeed(opts?: { before?: string; limit?: number }): Promise<Meal[]>;
  getMeal(id: string): Promise<Meal | null>;
  createMeal(meal: NewMeal): Promise<Meal>;
  setLiked(mealId: string, liked: boolean): Promise<void>;
}
