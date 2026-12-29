import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '../Button/Button';
import { SectionHead } from './SectionHead';

it('is a heading and its action works', async () => {
  const onPress = jest.fn();
  await render(<SectionHead title="Recientes" action={<Button variant="text" size="sm" onPress={onPress}>Ver todos</Button>} />);
  expect(screen.getByRole('header', { name: 'Recientes' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Ver todos' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
