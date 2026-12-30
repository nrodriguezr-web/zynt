import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '../Button/Button';
import { PriceBar } from './PriceBar';

it('opens the details from the price and goes on from the button', async () => {
  const onPress = jest.fn();
  const book = jest.fn();
  await render(<PriceBar price="$55.000 COP" note="30 min · Hoy" label="Cambiar la sesión" onPress={onPress} action={<Button onPress={book}>Reservar</Button>} />);
  expect(screen.getByText('30 min · Hoy')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Cambiar la sesión' }));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(book).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Reservar' }));
  expect(book).toHaveBeenCalledTimes(1);
});
