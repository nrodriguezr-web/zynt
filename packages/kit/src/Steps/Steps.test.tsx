import { render, screen } from '@testing-library/react-native';

import { Steps } from './Steps';

it('numbers the steps and marks only the last one as now', async () => {
  await render(<Steps steps={['Economía', 'Analista, EY', 'Gerente']} nowLabel="Actual" tone="blue" />);
  for (const words of ['1', 'Economía', '2', 'Analista, EY', '3', 'Gerente']) expect(screen.getByText(words)).toBeTruthy();
  expect(screen.getAllByText('Actual')).toHaveLength(1);
});
