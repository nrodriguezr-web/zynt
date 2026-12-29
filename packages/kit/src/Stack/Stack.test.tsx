import { render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { Stack } from './Stack';

it('shows every child', async () => {
  await render(
    <Stack>
      <Text>Uno</Text>
      <Text>Dos</Text>
    </Stack>,
  );
  expect(screen.getByText('Uno')).toBeTruthy();
  expect(screen.getByText('Dos')).toBeTruthy();
});
