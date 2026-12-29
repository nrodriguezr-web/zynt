import { render, screen } from '@testing-library/react-native';

import { Stat } from './Stat';

it('shows the label, the number and the context', async () => {
  await render(<Stat label="Gastado" value="$ 1.250.000" meta="vs. noviembre" size="lg" />);
  for (const words of ['Gastado', '$ 1.250.000', 'vs. noviembre']) expect(screen.getByText(words)).toBeTruthy();
});
