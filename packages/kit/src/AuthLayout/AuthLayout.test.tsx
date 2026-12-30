import { DeviceEventEmitter, Platform, StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { AuthLayout } from './AuthLayout';

const PHONE = { width: 390, height: 844 };
const layout = (testID: string, size: { width: number; height: number }) =>
  fireEvent(screen.getByTestId(testID), 'layout', { persist: jest.fn(), nativeEvent: { layout: { x: 0, y: 0, ...size } } });
const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);
const panel = () => StyleSheet.flatten(screen.getByTestId('auth-panel').props.contentContainerStyle);

/** Opens it on a phone, with this much space above the keyboard. */
async function open(height = PHONE.height, width = PHONE.width) {
  await render(
    <AuthLayout brand="Mentu" headline="Habla con alguien" stage={<Text>Muro</Text>}>
      <Text>Formulario</Text>
    </AuthLayout>,
  );
  await layout('auth', { width, height: PHONE.height });
  await layout('auth-room', { width, height });
}

it('shows the visual, its words and the form', async () => {
  await open();
  for (const words of ['Muro', 'Mentu', 'Habla con alguien', 'Formulario']) expect(screen.getByText(words)).toBeTruthy();
});

it('lifts the form by the real height of the keyboard', async () => {
  await open();
  await layout('auth-lift', PHONE);
  const [show, hide] = Platform.OS === 'ios' ? ['keyboardWillShow', 'keyboardWillHide'] : ['keyboardDidShow', 'keyboardDidHide'];
  await act(async () => void DeviceEventEmitter.emit(show, { duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 508, width: 390, height: 336 } }));
  expect(styleOf('auth-lift').paddingBottom).toBe(336);
  await act(async () => void DeviceEventEmitter.emit(hide, { duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 844, width: 390, height: 0 } }));
  expect(styleOf('auth-lift').paddingBottom).toBe(0);
});

it('tightens the form at 540', async () => {
  await open(541);
  expect(panel().paddingTop).toBe(24);
  await layout('auth-room', { width: 390, height: 540 });
  expect(panel().paddingTop).toBe(16);
});

it('gives the form everything at 415', async () => {
  await open(416);
  expect(screen.getByText('Muro')).toBeTruthy();
  await layout('auth-room', { width: 390, height: 415 });
  expect(screen.queryByText('Muro')).toBeNull();
  expect(screen.getByText('Formulario')).toBeTruthy();
});

it('hides the headline and then the brand when the visual is short', async () => {
  await open();
  await layout('auth-stage', { width: 390, height: 260 });
  expect(screen.queryByText('Habla con alguien')).toBeNull();
  expect(screen.getByText('Mentu')).toBeTruthy();
  await layout('auth-stage', { width: 390, height: 118 });
  expect(screen.queryByText('Mentu')).toBeNull();
});

it('follows the same rules on a tablet', async () => {
  await open(415, 768);
  expect(screen.queryByText('Muro')).toBeNull();
  expect(panel().paddingTop).toBe(16);
});

it('puts both halves side by side from 900', async () => {
  await open(PHONE.height, 899);
  expect(styleOf('auth-room').flexDirection).toBeUndefined();
  await layout('auth-room', { width: 900, height: 400 });
  expect(styleOf('auth-room').flexDirection).toBe('row');
  expect(screen.getByText('Muro')).toBeTruthy();
});
