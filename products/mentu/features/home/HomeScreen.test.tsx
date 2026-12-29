import { render, screen } from '@testing-library/react-native';

import { HomeScreen } from './HomeScreen';

it('R1: shows its rows', async () => {
  await render(<HomeScreen />);
  expect(screen.getByText('Ejemplo')).toBeTruthy();
});
