import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './Button';

it('runs its action', async () => {
  const onPress = jest.fn();
  await render(<Button onPress={onPress}>Guardar</Button>);
  await fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('does nothing when disabled', async () => {
  const onPress = jest.fn();
  await render(<Button disabled onPress={onPress}>Guardar</Button>);
  await fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));
  expect(onPress).not.toHaveBeenCalled();
});

it('shows that it is working and ignores more taps', async () => {
  const onPress = jest.fn();
  await render(<Button loading icon="mail" onPress={onPress}>Enviar código</Button>);
  expect(screen.getByTestId('spinner')).toBeTruthy();
  const button = screen.getByRole('button', { name: 'Enviar código', busy: true, disabled: true });
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});
