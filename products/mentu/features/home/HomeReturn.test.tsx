import { act, fireEvent, screen } from '@testing-library/react-native';
import { router, Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import { HomeScreen } from './HomeScreen';

// The place in the list belongs to the scroll view, which has no real scroll here: the same Home staying mounted is what keeps it.
it('R16: opening a mentor and coming back keeps my search and my filters', async () => {
  jest.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ locale: 'es-CO' } as Intl.ResolvedDateTimeFormatOptions);
  await renderRouter({ _layout: () => <Stack screenOptions={{ headerShown: false }} />, index: HomeScreen, 'mentor/[id]': () => null });
  await fireEvent.press(screen.getByText('Consigue tu primer empleo'));
  await fireEvent.changeText(screen.getByLabelText('Busca mentores por cargo, empresa o habilidad'), 'mariana costa');
  await fireEvent.press(screen.getByRole('button', { name: /^Mariana Costa/ }));
  expect(screen).toHavePathname('/mentor/mariana-costa');
  await act(async () => router.back());
  expect(screen).toHavePathname('/');
  expect(screen.getByText('1 mentor')).toBeTruthy();
  expect(screen.getByText('Mentores para “mariana costa”')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Quitar Inicio de carrera' })).toBeTruthy();
});
