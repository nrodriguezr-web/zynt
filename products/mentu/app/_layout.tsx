import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { flightRoute, LabProvider, useLabFonts } from '@lab/kit';

import { BookSheet } from '../features/login';
import { product } from '../product.config';

export default function Layout() {
  const ready = useLabFonts();
  if (!ready) return null;
  return (
    <LabProvider theme={product.theme}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="mentor/[id]" options={flightRoute} />
      </Stack>
      <BookSheet />
    </LabProvider>
  );
}
