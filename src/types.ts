/**
 * Core domain types. The feed MVP uses Profile, Meal, MealItem and Nutrients.
 * Copying meals (sourceMealId), meal plans and shopping lists are modelled
 * here so later features slot in without reshaping stored data.
 */

/** Nutrient amounts. Macros in grams, energy in kcal, micros in their own unit (see MICRONUTRIENTS). */
export interface Nutrients {
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber?: number; // g
  sugar?: number; // g
  /** Keyed by MicronutrientKey, e.g. { sodium: 540, iron: 3.2 } */
  micros?: Partial<Record<MicronutrientKey, number>>;
}

export type MicronutrientKey =
  | 'sodium'
  | 'potassium'
  | 'calcium'
  | 'iron'
  | 'magnesium'
  | 'zinc'
  | 'vitaminA'
  | 'vitaminC'
  | 'vitaminD'
  | 'vitaminB12'
  | 'folate';

export interface MicronutrientInfo {
  key: MicronutrientKey;
  label: string;
  unit: 'mg' | 'µg';
  /** Adult daily value, used to show % DV. */
  dailyValue: number;
}

export const MICRONUTRIENTS: MicronutrientInfo[] = [
  { key: 'sodium', label: 'Sodium', unit: 'mg', dailyValue: 2300 },
  { key: 'potassium', label: 'Potassium', unit: 'mg', dailyValue: 4700 },
  { key: 'calcium', label: 'Calcium', unit: 'mg', dailyValue: 1300 },
  { key: 'iron', label: 'Iron', unit: 'mg', dailyValue: 18 },
  { key: 'magnesium', label: 'Magnesium', unit: 'mg', dailyValue: 420 },
  { key: 'zinc', label: 'Zinc', unit: 'mg', dailyValue: 11 },
  { key: 'vitaminA', label: 'Vitamin A', unit: 'µg', dailyValue: 900 },
  { key: 'vitaminC', label: 'Vitamin C', unit: 'mg', dailyValue: 90 },
  { key: 'vitaminD', label: 'Vitamin D', unit: 'µg', dailyValue: 20 },
  { key: 'vitaminB12', label: 'Vitamin B12', unit: 'µg', dailyValue: 2.4 },
  { key: 'folate', label: 'Folate', unit: 'µg', dailyValue: 400 },
];

export type Role = 'athlete' | 'coach';

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  role: Role;
  bio?: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

/**
 * One ingredient in a meal. `productLinks` is where store links will live
 * for "where to buy" and one-click shopping later.
 */
export interface MealItem {
  id: string;
  name: string;
  quantity: number;
  unit: string; // g, oz, cup, piece...
  nutrients?: Nutrients;
  productLinks?: ProductLink[];
}

export interface ProductLink {
  retailer: string; // e.g. "instacart", "walmart", "kroger"
  productId?: string;
  url: string;
  price?: number;
  currency?: string;
}

export interface Meal {
  id: string;
  authorId: string;
  author?: Profile;
  title: string;
  caption?: string;
  photoUrl?: string;
  mealType: MealType;
  /** Totals for the whole meal as eaten. */
  nutrients: Nutrients;
  servings: number;
  items: MealItem[];
  tags: string[];
  visibility: 'public' | 'followers' | 'private';
  /** Set when this meal was copied from another user's meal (future feature). */
  sourceMealId?: string;
  likeCount: number;
  commentCount: number;
  likedByMe?: boolean;
  createdAt: string; // ISO
}

export type NewMeal = Omit<
  Meal,
  'id' | 'authorId' | 'author' | 'likeCount' | 'commentCount' | 'likedByMe' | 'createdAt'
>;

// ---- Future features (types only; not built yet) ----

export interface MealPlan {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  source: 'coach' | 'ai' | 'user';
  days: number;
  targets?: Nutrients; // daily targets
  entries: { day: number; mealType: MealType; mealId: string }[];
  createdAt: string;
}

export interface ShoppingList {
  id: string;
  ownerId: string;
  title: string;
  mealPlanId?: string;
  items: {
    name: string;
    quantity: number;
    unit: string;
    productLink?: ProductLink;
    checked: boolean;
  }[];
  createdAt: string;
}
