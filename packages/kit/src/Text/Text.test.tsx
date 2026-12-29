import { render, screen } from '@testing-library/react-native';

import { Text } from './Text';

it('shows the words and marks headings for screen readers', async () => {
  await render(<Text heading>Presupuestos</Text>);
  expect(screen.getByRole('header', { name: 'Presupuestos' })).toBeTruthy();
});
