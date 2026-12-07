import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MacroBar } from '../src/components/MacroBar';
import { MealPhoto } from '../src/components/MealPhoto';
import { repo } from '../src/data';
import { kcalFromMacros } from '../src/lib/format';
import { colors, radius } from '../src/lib/theme';
import { MICRONUTRIENTS, type MealItem, type MealType, type MicronutrientKey, type NewMeal } from '../src/types';

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const num = (s: string) => (s.trim() === '' ? undefined : Number(s.replace(',', '.')));

interface ItemDraft { name: string; quantity: string; unit: string }

export default function NewMealScreen() {
  const [photo, setPhoto] = useState<string | undefined>();
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [mealType, setMealType] = useState<MealType>(defaultMealType());
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [calories, setCalories] = useState('');
  const [fiber, setFiber] = useState('');
  const [sugar, setSugar] = useState('');
  const [showMicros, setShowMicros] = useState(false);
  const [micros, setMicros] = useState<Partial<Record<MicronutrientKey, string>>>({});
  const [items, setItems] = useState<ItemDraft[]>([{ name: '', quantity: '', unit: 'g' }]);
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const p = num(protein) ?? 0, c = num(carbs) ?? 0, f = num(fat) ?? 0;
  const autoKcal = kcalFromMacros(p, c, f);
  const kcal = num(calories) ?? autoKcal;

  const pickPhoto = async (camera: boolean) => {
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.8 };
    if (camera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return setError('Camera permission is needed to take a photo.');
    }
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const submit = async () => {
    if (!title.trim()) return setError('Give your meal a name.');
    if ([protein, carbs, fat].some((v) => v.trim() === '' || Number.isNaN(num(v)))) return setError('Enter protein, carbs and fat (grams).');
    setError(null);
    setSaving(true);
    const microValues = Object.fromEntries(
      Object.entries(micros).map(([k, v]) => [k, num(v ?? '')]).filter(([, v]) => v != null && !Number.isNaN(v)),
    );
    const mealItems: MealItem[] = items
      .filter((i) => i.name.trim())
      .map((i, idx) => ({ id: `i${idx}`, name: i.name.trim(), quantity: num(i.quantity) ?? 1, unit: i.unit.trim() || 'serving' }));
    const meal: NewMeal = {
      title: title.trim(),
      caption: caption.trim() || undefined,
      photoUrl: photo,
      mealType,
      servings: 1,
      nutrients: { calories: kcal, protein: p, carbs: c, fat: f, fiber: num(fiber), sugar: num(sugar), micros: microValues },
      items: mealItems,
      tags: tags.split(/[\s,#]+/).map((t) => t.trim().toLowerCase()).filter(Boolean),
      visibility: 'public',
    };
    try {
      await repo.createMeal(meal);
      router.back();
    } catch (e: any) {
      setError(e?.message ?? 'Could not post meal');
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <MealPhoto meal={{ photoUrl: photo, mealType }} height={200} radius={radius.md} />
          <View style={styles.row}>
            <Btn label={photo ? 'Change photo' : 'Choose photo'} onPress={() => pickPhoto(false)} />
            {Platform.OS !== 'web' ? <Btn label="Take photo" onPress={() => pickPhoto(true)} /> : null}
          </View>
        </View>

        <View style={styles.card}>
          <Field label="Meal name">
            <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. Chicken burrito bowl" />
          </Field>
          <Field label="Caption">
            <TextInput style={[styles.input, { minHeight: 70 }]} value={caption} onChangeText={setCaption} placeholder="How was it? Any tips?" multiline />
          </Field>
          <Text style={styles.label}>Meal</Text>
          <View style={styles.chips}>
            {MEAL_TYPES.map((t) => (
              <Pressable key={t} onPress={() => setMealType(t)} style={[styles.chip, mealType === t && styles.chipOn]}>
                <Text style={[styles.chipText, mealType === t && styles.chipTextOn]}>{t}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.h2}>Macros</Text>
          <View style={styles.grid}>
            <NumField label="Protein (g)" value={protein} onChange={setProtein} color={colors.protein} />
            <NumField label="Carbs (g)" value={carbs} onChange={setCarbs} color={colors.carbs} />
            <NumField label="Fat (g)" value={fat} onChange={setFat} color={colors.fat} />
          </View>
          <View style={styles.grid}>
            <NumField label="Calories" value={calories} onChange={setCalories} placeholder={String(autoKcal)} />
            <NumField label="Fiber (g)" value={fiber} onChange={setFiber} />
            <NumField label="Sugar (g)" value={sugar} onChange={setSugar} />
          </View>
          {p + c + f > 0 ? <MacroBar nutrients={{ calories: kcal, protein: p, carbs: c, fat: f }} /> : null}
          <Text style={styles.hint}>Calories fill in from your macros unless you type your own.</Text>

          <Pressable onPress={() => setShowMicros(!showMicros)} style={{ marginTop: 14 }}>
            <Text style={styles.link}>{showMicros ? '− Hide micronutrients' : '+ Add micronutrients'}</Text>
          </Pressable>
          {showMicros ? (
            <View style={[styles.grid, { flexWrap: 'wrap', marginTop: 10 }]}>
              {MICRONUTRIENTS.map((m) => (
                <View key={m.key} style={{ width: '31%' }}>
                  <NumField label={`${m.label} (${m.unit})`} value={micros[m.key] ?? ''} onChange={(v) => setMicros({ ...micros, [m.key]: v })} />
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.h2}>Ingredients</Text>
          {items.map((it, idx) => (
            <View key={idx} style={[styles.row, { marginTop: idx ? 8 : 0 }]}>
              <TextInput style={[styles.input, { flex: 3 }]} placeholder="Ingredient" value={it.name} onChangeText={(v) => setItems(items.map((x, i) => (i === idx ? { ...x, name: v } : x)))} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Qty" keyboardType="decimal-pad" value={it.quantity} onChangeText={(v) => setItems(items.map((x, i) => (i === idx ? { ...x, quantity: v } : x)))} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Unit" value={it.unit} onChangeText={(v) => setItems(items.map((x, i) => (i === idx ? { ...x, unit: v } : x)))} />
              {items.length > 1 ? (
                <Pressable onPress={() => setItems(items.filter((_, i) => i !== idx))} hitSlop={8}>
                  <Text style={styles.remove}>✕</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
          <Pressable onPress={() => setItems([...items, { name: '', quantity: '', unit: 'g' }])} style={{ marginTop: 12 }}>
            <Text style={styles.link}>+ Add ingredient</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Field label="Tags">
            <TextInput style={styles.input} value={tags} onChangeText={setTags} placeholder="high-protein, meal-prep" autoCapitalize="none" />
          </Field>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable onPress={submit} disabled={saving} style={[styles.submit, saving && { opacity: 0.6 }]} accessibilityRole="button">
          <Text style={styles.submitText}>{saving ? 'Posting…' : 'Post meal'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function defaultMealType(): MealType {
  const h = new Date().getHours();
  return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snack';
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function NumField({ label, value, onChange, color, placeholder }: { label: string; value: string; onChange: (v: string) => void; color?: string; placeholder?: string }) {
  return (
    <View style={{ flex: 1, marginBottom: 10 }}>
      <Text style={[styles.label, color && { color }]}>{label}</Text>
      <TextInput style={styles.input} value={value} onChangeText={onChange} keyboardType="decimal-pad" placeholder={placeholder ?? '0'} />
    </View>
  );
}

function Btn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.btn}>
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 14, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center', paddingBottom: 40 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.border },
  h2: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12 },
  grid: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.text, backgroundColor: '#FBFCFA', minWidth: 0 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, textTransform: 'capitalize', fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  hint: { fontSize: 12, color: colors.muted, marginTop: 8 },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  remove: { color: colors.muted, fontSize: 16, paddingHorizontal: 4 },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm, backgroundColor: colors.primarySoft },
  btnText: { color: colors.primary, fontWeight: '700' },
  error: { color: colors.danger, textAlign: 'center' },
  submit: { backgroundColor: colors.primary, paddingVertical: 15, borderRadius: radius.md, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
