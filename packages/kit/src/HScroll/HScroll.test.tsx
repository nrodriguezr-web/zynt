import { fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { HScroll } from './HScroll';

const hidden = { includeHiddenElements: true };
const dots = () => screen.getAllByTestId(/^dot/, hidden).map((dot) => dot.props.testID);

it('moves the dots card by card and lets the next card peek in', async () => {
  await render(
    <HScroll label="Destacados">
      <Text>Uno</Text>
      <Text>Dos</Text>
      {null}
      <Text>Tres</Text>
    </HScroll>,
  );
  const row = screen.getByLabelText('Destacados');
  await fireEvent(row, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 112 } } });
  expect(row.props.snapToInterval).toBe(326 + 8);
  expect(dots()).toEqual(['dot-on', 'dot', 'dot']);
  await fireEvent.scroll(row, { nativeEvent: { contentOffset: { x: 334, y: 0 } } });
  expect(dots()).toEqual(['dot', 'dot-on', 'dot']);
});

it('has no dots with a single card', async () => {
  await render(<HScroll label="Destacados"><Text>Uno</Text></HScroll>);
  expect(screen.getByText('Uno')).toBeTruthy();
  expect(screen.queryByTestId('dot-on', hidden)).toBeNull();
});
