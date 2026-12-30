import { render, screen } from '@testing-library/react-native';

import { ReviewCard } from './ReviewCard';

it('shows who said it, when, the stars and the words', async () => {
  await render(<ReviewCard author="Laura" about="estudiante" date="Diciembre 2026" stars={5} starsLabel="5 de 5">Muy claro.</ReviewCard>);
  for (const words of ['Laura', 'estudiante', '· Diciembre 2026', 'Muy claro.']) expect(screen.getByText(words)).toBeTruthy();
  expect(screen.getByLabelText('5 de 5')).toBeTruthy();
});
