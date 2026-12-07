import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../src/lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTitleStyle: { fontWeight: '700', color: colors.text },
          headerTintColor: colors.primary,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Nourish' }} />
        <Stack.Screen name="new" options={{ title: 'Post a meal', presentation: 'modal' }} />
        <Stack.Screen name="meal/[id]" options={{ title: 'Meal' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
