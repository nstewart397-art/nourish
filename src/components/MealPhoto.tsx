import { Image, StyleSheet, Text, View } from 'react-native';
import { MEAL_EMOJI } from '../lib/theme';
import type { Meal } from '../types';

const TINTS: Record<string, string> = {
  breakfast: '#FCEFD9',
  lunch: '#E3F3EA',
  dinner: '#E6ECFA',
  snack: '#FBE4E4',
};

export function MealPhoto({ meal, height = 220, radius = 0 }: { meal: Pick<Meal, 'photoUrl' | 'mealType'>; height?: number; radius?: number }) {
  if (meal.photoUrl) {
    return <Image source={{ uri: meal.photoUrl }} style={{ width: '100%', height, borderRadius: radius }} resizeMode="cover" />;
  }
  return (
    <View style={[styles.placeholder, { height, borderRadius: radius, backgroundColor: TINTS[meal.mealType] }]}>
      <Text style={{ fontSize: height * 0.32 }}>{MEAL_EMOJI[meal.mealType]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: { width: '100%', alignItems: 'center', justifyContent: 'center' },
});
