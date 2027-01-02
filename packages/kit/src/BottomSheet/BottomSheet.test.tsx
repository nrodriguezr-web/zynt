import { Animated, DeviceEventEmitter, Platform } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { BottomSheet } from './BottomSheet';

it('shows its content only while open', async () => {
  await render(
    <BottomSheet open={false} title="Detalle" onClose={jest.fn()}>
      <Text>Contenido</Text>
    </BottomSheet>,
  );
  expect(screen.queryByText('Contenido')).toBeNull();
});

it('closes from its button', async () => {
  const onClose = jest.fn();
  await render(
    <BottomSheet open title="Detalle" onClose={onClose} closeLabel="Cerrar">
      <Text>Contenido</Text>
    </BottomSheet>,
  );
  expect(screen.getByText('Contenido')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('goes back a step from its arrow, only when there is one', async () => {
  const onBack = jest.fn();
  const sheet = (back?: () => void) => (
    <BottomSheet open title="Detalle" onClose={jest.fn()} onBack={back} backLabel="Volver">
      <Text>Contenido</Text>
    </BottomSheet>
  );
  await render(sheet());
  expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
  await screen.rerender(sheet(onBack));
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(onBack).toHaveBeenCalledTimes(1);
});

const layout = (testID: string, height: number) => fireEvent(screen.getByTestId(testID), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } });
const settle = () => act(async () => jest.advanceTimersByTime(2000));

it.each(['ios', 'android'] as const)('stays above the keyboard on %s', async (os) => {
  const glide = jest.spyOn(Animated, 'spring');
  const topOf = () => (glide.mock.lastCall?.[1] as { toValue: number }).toValue;
  const before = Platform.OS;
  Platform.OS = os;
  await render(
    <BottomSheet open title="Detalle" onClose={jest.fn()}>
      <Text>Contenido</Text>
    </BottomSheet>,
  );
  await layout('sheet-room', 844);
  await layout('sheet-card', 300);
  expect(topOf()).toBe(544);
  await act(async () => void DeviceEventEmitter.emit(os === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', { duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 508, width: 390, height: 336 } }));
  expect(topOf()).toBe(208);
  Platform.OS = before;
  glide.mockRestore();
});

it('slides away before it goes, and nobody can use it meanwhile', async () => {
  jest.useFakeTimers();
  // Like a screen that forgets what was open as soon as it closes.
  const sheet = (open: boolean) => (
    <BottomSheet open={open} title={open ? 'Detalle' : ''} onClose={jest.fn()}>
      <Text>{open ? 'Contenido' : ''}</Text>
    </BottomSheet>
  );
  const hidden = { includeHiddenElements: true };
  await render(sheet(true));
  await settle();
  await screen.rerender(sheet(false));
  expect(screen.queryByText('Contenido')).toBeNull();
  for (const words of ['Detalle', 'Contenido']) expect(screen.getByText(words, hidden)).toBeTruthy();
  await settle();
  expect(screen.queryByText('Contenido', hidden)).toBeNull();
  jest.useRealTimers();
});
