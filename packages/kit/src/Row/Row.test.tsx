import { render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { Row } from './Row';

it('keeps every child when the widths are equal', async () => {
  await render(
    <Row equal>
      <Text>Ingresos</Text>
      {null}
      <Text>Gastos</Text>
    </Row>,
  );
  expect(screen.getByText('Ingresos')).toBeTruthy();
  expect(screen.getByText('Gastos')).toBeTruthy();
});
