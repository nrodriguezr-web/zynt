import { render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { glyphs } from './glyphs';
import { Icon, type IconName } from './Icon';

it('draws every glyph', async () => {
  const names = Object.keys(glyphs) as IconName[];
  await render(
    <>
      {names.map((name) => (
        <Icon key={name} name={name} />
      ))}
      <Text>Listo</Text>
    </>,
  );
  expect(screen.getByText('Listo')).toBeTruthy();
});
