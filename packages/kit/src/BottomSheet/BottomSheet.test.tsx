import { DeviceEventEmitter, Platform, StyleSheet } from 'react-native';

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

it.each(['ios', 'android'] as const)('stays above the keyboard on %s', async (os) => {
  const before = Platform.OS;
  Platform.OS = os;
  await render(
    <BottomSheet open title="Detalle" onClose={jest.fn()}>
      <Text>Contenido</Text>
    </BottomSheet>,
  );
  await fireEvent(screen.getByTestId('sheet-lift'), 'layout', { persist: jest.fn(), nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } });
  await act(async () => void DeviceEventEmitter.emit(os === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', { duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 508, width: 390, height: 336 } }));
  expect(StyleSheet.flatten(screen.getByTestId('sheet-lift').props.style).paddingBottom).toBe(336);
  Platform.OS = before;
});
