import type { Nutrients } from '../types';

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export const round = (n: number, d = 0) => {
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

/** Share of calories from each macro (protein & carbs 4 kcal/g, fat 9 kcal/g). */
export function macroSplit(n: Nutrients) {
  const p = n.protein * 4, c = n.carbs * 4, f = n.fat * 9;
  const total = p + c + f || 1;
  return { protein: p / total, carbs: c / total, fat: f / total };
}

/** Calories implied by macros, used to prefill calories on the post form. */
export const kcalFromMacros = (p: number, c: number, f: number) => Math.round(p * 4 + c * 4 + f * 9);

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
