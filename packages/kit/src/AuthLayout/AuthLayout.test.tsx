import { AccessibilityInfo, Animated, DeviceEventEmitter, Platform, StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { AuthLayout } from './AuthLayout';

const PHONE = { width: 390, height: 844 };
const layout = (testID: string, size: { width: number; height: number }) =>
  fireEvent(screen.getByTestId(testID), 'layout', { persist: jest.fn(), nativeEvent: { layout: { x: 0, y: 0, ...size } } });
const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);
const padding = () => StyleSheet.flatten(screen.getByTestId('auth-panel').props.contentContainerStyle);

/** Where the panel's top glides to, from the top of the phone. */
let glide: jest.SpyInstance;
const topOf = () => (glide.mock.lastCall?.[1] as { toValue: number }).toValue;
const settle = () => act(async () => jest.advanceTimersByTime(2000));
const [SHOW, HIDE] = Platform.OS === 'ios' ? ['keyboardWillShow', 'keyboardWillHide'] : ['keyboardDidShow', 'keyboardDidHide'];
/** Opens the keyboard so that this much is left above it. The whole phone closes it. */
const keyboard = (left: number) =>
  act(async () => void DeviceEventEmitter.emit(left < PHONE.height ? SHOW : HIDE, { duration: 250, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: left, width: 390, height: PHONE.height - left } }));
const page = (step = 0) => (
  <AuthLayout brand="Mentu" headline="Habla con alguien" stage={<Text>Muro</Text>} step={step} small={step > 0}>
    <Text>{`Formulario ${step}`}</Text>
  </AuthLayout>
);

/** Opens it on a phone, with this much space above the keyboard. */
async function open(left = PHONE.height, width = PHONE.width) {
  await render(page());
  await layout('auth-room', { width, height: PHONE.height });
  await keyboard(left);
}
beforeEach(() => {
  jest.useFakeTimers();
  glide = jest.spyOn(Animated, 'spring');
});
afterEach(() => {
  jest.useRealTimers();
  glide.mockRestore();
});

it('shows the visual, its words and the form', async () => {
  await open();
  for (const words of ['Muro', 'Mentu', 'Habla con alguien', 'Formulario 0']) expect(screen.getByText(words)).toBeTruthy();
});

it('lifts the form by the real height of the keyboard, gliding', async () => {
  await open();
  await layout('auth-panel', { width: 390, height: 300 });
  expect(topOf()).toBe(544);
  await keyboard(508);
  expect(topOf()).toBe(208);
  await keyboard(PHONE.height);
  expect(topOf()).toBe(544);
});

it('glides to the height of each step, and the last one fades away meanwhile', async () => {
  const hidden = { includeHiddenElements: true };
  await open();
  await layout('auth-panel', { width: 390, height: 300 });
  await settle();
  await screen.rerender(page(1));
  await layout('auth-panel', { width: 390, height: 360 });
  expect(topOf()).toBe(484);
  expect(screen.getByText('Formulario 1')).toBeTruthy();
  expect(screen.queryByText('Formulario 0')).toBeNull();
  expect(screen.getByText('Formulario 0', hidden)).toBeTruthy();
  await settle();
  expect(screen.queryByText('Formulario 0', hidden)).toBeNull();
});

it('tightens the form at 540, and in the steps after the first', async () => {
  await open(541);
  expect(padding().paddingTop).toBe(24);
  await keyboard(540);
  expect(padding().paddingTop).toBe(16);
  await keyboard(PHONE.height);
  await screen.rerender(page(1));
  expect(padding().paddingTop).toBe(16);
});

it('gives the form everything at 415', async () => {
  await open(416);
  expect(screen.getByText('Muro')).toBeTruthy();
  await keyboard(415);
  expect(screen.queryByText('Muro')).toBeNull();
  expect(styleOf('auth-panel').minHeight).toBe(415);
  expect(screen.getByText('Formulario 0')).toBeTruthy();
});

it('hides the headline and then the brand when the visual is short', async () => {
  await open();
  await layout('auth-panel', { width: 390, height: PHONE.height - 260 + 28 });
  expect(screen.queryByText('Habla con alguien')).toBeNull();
  expect(screen.getByText('Mentu')).toBeTruthy();
  await layout('auth-panel', { width: 390, height: PHONE.height - 118 + 28 });
  expect(screen.queryByText('Mentu')).toBeNull();
});

it('follows the same rules on a tablet', async () => {
  await open(415, 768);
  expect(screen.queryByText('Muro')).toBeNull();
  expect(padding().paddingTop).toBe(16);
});

it('puts both halves side by side from 900', async () => {
  await open(PHONE.height, 899);
  expect(styleOf('auth-stage').right).toBe(0);
  await layout('auth-room', { width: 900, height: 400 });
  expect(styleOf('auth-stage').right).toBe(styleOf('auth-lift').width);
  expect(screen.getByText('Muro')).toBeTruthy();
});

it('moves nothing when the phone asks for less motion', async () => {
  const hidden = { includeHiddenElements: true };
  await open();
  const listen = AccessibilityInfo.addEventListener as unknown as jest.Mock;
  const tell = listen.mock.calls.find(([name]) => name === 'reduceMotionChanged')?.[1] as (on: boolean) => void;
  await act(async () => tell(true));
  glide.mockClear();
  await screen.rerender(page(1));
  await layout('auth-panel', { width: 390, height: 360 });
  expect(screen.queryByText('Formulario 0', hidden)).toBeNull();
  expect(styleOf('auth-lift').transform).toEqual([{ translateY: 484 }]);
  expect(glide).not.toHaveBeenCalled();
  await act(async () => tell(false));
});
