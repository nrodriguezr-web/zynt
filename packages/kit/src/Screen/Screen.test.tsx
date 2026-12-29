import { render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { Screen } from './Screen';

it('shows the header, the content and the footer', async () => {
  await render(
    <Screen header={<Text>Arriba</Text>} footer={<Text>Abajo</Text>}>
      <Text>Contenido</Text>
    </Screen>,
  );
  for (const words of ['Arriba', 'Contenido', 'Abajo']) expect(screen.getByText(words)).toBeTruthy();
});
