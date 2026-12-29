import { fireEvent, render, screen } from '@testing-library/react-native';

import { HomeScreen } from './HomeScreen';

it('R2: answers the question of the screen: how much can I spend', async () => {
  await render(<HomeScreen />);
  expect(screen.getByText('Puedes gastar')).toBeTruthy();
  expect(screen.getByText('$ 2.539.700')).toBeTruthy();
});

it('R6: opens a movement and closes it', async () => {
  await render(<HomeScreen />);
  expect(screen.queryByText('Categoría')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Mercado, Hoy, −$ 184.000' }));
  expect(screen.getByText('Categoría')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar' }));
  expect(screen.queryByText('Categoría')).toBeNull();
});
