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
