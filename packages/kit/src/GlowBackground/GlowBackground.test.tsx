import { render, screen } from '@testing-library/react-native';

import { GlowBackground } from './GlowBackground';

it('is a 200px band that screen readers and fingers ignore', async () => {
  await render(<GlowBackground />);
  expect(screen.queryByTestId('glow')).toBeNull();
  expect(screen.getByTestId('glow', { includeHiddenElements: true })).toHaveStyle({ height: 200, pointerEvents: 'none' });
});
