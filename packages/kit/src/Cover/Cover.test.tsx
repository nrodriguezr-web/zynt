import { act, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { Cover } from './Cover';

const page = (show: boolean) => <Cover show={show} cover={<Text>Bienvenida</Text>}><Text>App</Text></Cover>;
const hidden = { includeHiddenElements: true };
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('keeps the app out until it leaves, and then fades over it', async () => {
  await render(page(true));
  expect(screen.getByText('Bienvenida')).toBeTruthy();
  expect(screen.queryByText('App', hidden)).toBeNull();
  await screen.rerender(page(false));
  expect(screen.getByText('App')).toBeTruthy();
  expect(screen.queryByText('Bienvenida')).toBeNull();
  expect(screen.getByText('Bienvenida', hidden)).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(1000));
  expect(screen.queryByText('Bienvenida', hidden)).toBeNull();
});

it('is not there when it was never needed', async () => {
  await render(page(false));
  expect(screen.queryByText('Bienvenida', hidden)).toBeNull();
});
