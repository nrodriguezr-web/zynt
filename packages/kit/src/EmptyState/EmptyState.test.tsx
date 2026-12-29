import { render, screen } from '@testing-library/react-native';

import { EmptyState } from './EmptyState';

it('says that nothing matches and what to try', async () => {
  await render(<EmptyState title="Ningún mentor coincide" text="Prueba otra palabra." />);
  expect(screen.getByRole('header', { name: 'Ningún mentor coincide' })).toBeTruthy();
  expect(screen.getByText('Prueba otra palabra.')).toBeTruthy();
});
