import { fireEvent, render, screen } from '@testing-library/react-native';

import { MoreText } from './MoreText';

const tall = (id: string, height: number) => fireEvent(screen.getByTestId(id, { includeHiddenElements: true }), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height } } });

it('is cut at three lines until someone asks for the rest', async () => {
  await render(<MoreText moreLabel="Leer más">Un texto largo</MoreText>);
  await tall('more-cut', 63);
  await tall('more-whole', 105);
  expect(screen.getByText('Un texto largo').props.numberOfLines).toBe(3);
  await fireEvent.press(screen.getByRole('button', { name: 'Leer más' }));
  expect(screen.getByText('Un texto largo').props.numberOfLines).toBeUndefined();
  expect(screen.queryByRole('button')).toBeNull();
});

it('has no button when everything fits', async () => {
  await render(<MoreText moreLabel="Leer más">Un texto corto</MoreText>);
  await tall('more-cut', 42);
  await tall('more-whole', 42);
  expect(screen.queryByRole('button')).toBeNull();
});
