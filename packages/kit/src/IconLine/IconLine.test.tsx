import { render, screen } from '@testing-library/react-native';

import { IconLine } from './IconLine';

it('shows its fact', async () => {
  await render(<IconLine icon="globe">Llamada en español o inglés</IconLine>);
  expect(screen.getByText('Llamada en español o inglés')).toBeTruthy();
});
