import { LocalMealRepository } from './localRepository';
import type { MealRepository } from './repository';
import { SupabaseMealRepository } from './supabaseRepository';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Uses Supabase when configured in .env, otherwise on-device demo data. */
export const repo: MealRepository = url && key ? new SupabaseMealRepository(url, key) : new LocalMealRepository();
export const backendName = url && key ? 'supabase' : 'local';
export type { MealRepository };
