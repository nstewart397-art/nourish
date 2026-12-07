import type { Meal, Profile } from '../types';

export const SEED_PROFILES: Profile[] = [
  { id: 'u-me', username: 'you', displayName: 'You', role: 'athlete' },
  { id: 'u-coach-maya', username: 'coachmaya', displayName: 'Coach Maya', role: 'coach', bio: 'Sports dietitian. Endurance fueling.' },
  { id: 'u-jordan', username: 'jordanlifts', displayName: 'Jordan Reyes', role: 'athlete' },
  { id: 'u-sam', username: 'samruns', displayName: 'Sam Patel', role: 'athlete' },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const SEED_MEALS: Meal[] = [
  {
    id: 'm-1',
    authorId: 'u-coach-maya',
    title: 'Pre-long-run oats bowl',
    caption: 'What I give my marathoners 2–3h before a long run. Easy carbs, a bit of protein, low fiber.',
    mealType: 'breakfast',
    servings: 1,
    nutrients: {
      calories: 610, protein: 28, carbs: 96, fat: 13, fiber: 9, sugar: 31,
      micros: { sodium: 220, potassium: 780, calcium: 310, iron: 3.8, magnesium: 140, vitaminC: 12, vitaminB12: 1.1 },
    },
    items: [
      { id: 'i1', name: 'Rolled oats', quantity: 80, unit: 'g' },
      { id: 'i2', name: 'Greek yogurt, 2%', quantity: 170, unit: 'g' },
      { id: 'i3', name: 'Banana', quantity: 1, unit: 'medium' },
      { id: 'i4', name: 'Honey', quantity: 1, unit: 'tbsp' },
      { id: 'i5', name: 'Peanut butter', quantity: 1, unit: 'tbsp' },
    ],
    tags: ['endurance', 'pre-workout'],
    visibility: 'public',
    likeCount: 48, commentCount: 6, createdAt: hoursAgo(2),
  },
  {
    id: 'm-2',
    authorId: 'u-jordan',
    title: 'Chicken burrito bowl',
    caption: 'Post-leg-day refuel. Meal prepped 4 of these on Sunday.',
    mealType: 'lunch',
    servings: 1,
    nutrients: {
      calories: 720, protein: 56, carbs: 78, fat: 18, fiber: 14, sugar: 6,
      micros: { sodium: 980, potassium: 1150, calcium: 160, iron: 5.1, magnesium: 120, vitaminA: 210, vitaminC: 38 },
    },
    items: [
      { id: 'i1', name: 'Chicken breast, grilled', quantity: 180, unit: 'g' },
      { id: 'i2', name: 'Cilantro lime rice', quantity: 1, unit: 'cup' },
      { id: 'i3', name: 'Black beans', quantity: 0.5, unit: 'cup' },
      { id: 'i4', name: 'Pico de gallo', quantity: 0.5, unit: 'cup' },
      { id: 'i5', name: 'Avocado', quantity: 0.25, unit: 'whole' },
    ],
    tags: ['high-protein', 'meal-prep'],
    visibility: 'public',
    likeCount: 112, commentCount: 14, createdAt: hoursAgo(5),
  },
  {
    id: 'm-3',
    authorId: 'u-sam',
    title: 'Salmon, sweet potato & greens',
    mealType: 'dinner',
    servings: 1,
    nutrients: {
      calories: 640, protein: 42, carbs: 52, fat: 28, fiber: 9, sugar: 12,
      micros: { sodium: 410, potassium: 1580, calcium: 140, iron: 3.1, magnesium: 110, vitaminA: 1200, vitaminD: 14, vitaminB12: 4.8 },
    },
    items: [
      { id: 'i1', name: 'Atlantic salmon', quantity: 170, unit: 'g' },
      { id: 'i2', name: 'Sweet potato, roasted', quantity: 200, unit: 'g' },
      { id: 'i3', name: 'Broccolini', quantity: 1, unit: 'cup' },
      { id: 'i4', name: 'Olive oil', quantity: 1, unit: 'tsp' },
    ],
    tags: ['omega-3', 'recovery'],
    visibility: 'public',
    likeCount: 67, commentCount: 3, createdAt: hoursAgo(20),
  },
  {
    id: 'm-4',
    authorId: 'u-coach-maya',
    title: 'Recovery smoothie',
    caption: '3:1 carb to protein within 30 min of a hard session.',
    mealType: 'snack',
    servings: 1,
    nutrients: {
      calories: 390, protein: 25, carbs: 68, fat: 4, fiber: 6, sugar: 44,
      micros: { potassium: 820, calcium: 420, vitaminC: 95, magnesium: 70 },
    },
    items: [
      { id: 'i1', name: 'Whey protein', quantity: 1, unit: 'scoop' },
      { id: 'i2', name: 'Frozen mixed berries', quantity: 1, unit: 'cup' },
      { id: 'i3', name: 'Banana', quantity: 1, unit: 'medium' },
      { id: 'i4', name: 'Skim milk', quantity: 250, unit: 'ml' },
    ],
    tags: ['recovery', 'quick'],
    visibility: 'public',
    likeCount: 91, commentCount: 9, createdAt: hoursAgo(28),
  },
];
