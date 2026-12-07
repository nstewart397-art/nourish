# Nourish — meal feed MVP

A coaching + nutrition social app (iPhone, Android and web from one codebase).

**Stack:** Expo (React Native + React Native Web) with Expo Router, TypeScript, and a Supabase backend (Postgres, auth, photo storage). Until Supabase is configured, the app runs on on-device demo data so you can try it right away.

## Run it
```bash
npm install
npm run web        # browser
npm run ios        # iOS simulator / Expo Go
npm run android    # Android emulator / Expo Go
```
On a phone: install **Expo Go**, run `npx expo start`, and scan the QR code.

## What's built
- **Feed** (`app/index.tsx`): meals newest first, macro totals + macro split bar, coach badge, likes, pull to refresh, pagination.
- **Post a meal** (`app/new.tsx`): photo (library or camera), name, caption, meal type, protein/carbs/fat, calories auto-filled from macros, fiber, sugar, 11 micronutrients, ingredient list, tags.
- **Meal detail** (`app/meal/[id].tsx`): full macros with % split, micronutrients with % daily value, ingredients.

## Data layer
`src/data/repository.ts` defines what the UI needs. `src/data/index.ts` picks:
- `LocalMealRepository`: seed data + your posts saved on the device (default).
- `SupabaseMealRepository`: used when `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set in `.env` (see `.env.example`). Signs in anonymously for now.

## Connecting Supabase
1. Create a Supabase project, enable **Anonymous sign-ins** (Auth > Providers).
2. Run `supabase/migrations/0001_init.sql` in the SQL editor.
3. Copy `.env.example` to `.env` and fill in the URL and anon key.

## Ready for later (schema + types only)
- Copying meals: `meals.source_meal_id`
- Where to buy: `product_links` per ingredient
- Meal plans (coach / AI / user): `meal_plans`, `meal_plan_entries`
- Shopping lists & one-click checkout: `shopping_lists`, `shopping_list_items`
