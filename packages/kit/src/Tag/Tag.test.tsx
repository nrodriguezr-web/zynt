import { render, screen } from '@testing-library/react-native';

import { Tag } from './Tag';

it('shows its words in both looks', async () => {
  await render(
    <>
      <Tag>Plan de carrera</Tag>
      <Tag variant="outline">Elegir industria</Tag>
    </>,
  );
  expect(screen.getByText('Plan de carrera')).toBeTruthy();
  expect(screen.getByText('Elegir industria')).toBeTruthy();
});
