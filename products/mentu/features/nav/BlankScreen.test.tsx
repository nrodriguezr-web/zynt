import { fireEvent, render, screen } from '@testing-library/react-native';

import { forget, getSession } from '../../shared/session';
import { BlankScreen } from './BlankScreen';

const mockRouter = { canGoBack: jest.fn(() => true), back: jest.fn(), replace: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

const locale = (name: string) => jest.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ locale: name } as Intl.ResolvedDateTimeFormatOptions);
beforeEach(() => {
  jest.clearAllMocks();
  forget();
  locale('es-CO');
});
afterEach(() => jest.restoreAllMocks());

it('R3: a screen that is not built yet shows only its title', async () => {
  await render(<BlankScreen title="tabSessions" bar />);
  expect(screen.getByRole('header', { name: 'Sesiones' })).toBeTruthy();
  expect(screen.getByTestId('screen')).toHaveTextContent(/^Sesiones$/);
  expect(screen.queryByRole('button')).toBeNull();
});

it('R4: the back arrow goes to where I was, or to Home when there is nothing behind', async () => {
  await render(<BlankScreen title="saved" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
  expect(mockRouter.replace).not.toHaveBeenCalled();
  expect(getSession().looking).toBe(true); // so Home opens, not the welcome
  mockRouter.canGoBack.mockReturnValueOnce(false);
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
  expect(mockRouter.replace).toHaveBeenCalledWith('/');
});

it('R5: a Spanish phone reads Spanish and every other phone reads English', async () => {
  const spanish = await render(<BlankScreen title="guidance" />);
  expect(screen.getByText('Guía')).toBeTruthy();
  await spanish.unmount();
  locale('fr-FR');
  await render(<BlankScreen title="guidance" />);
  expect(screen.getByText('Guidance')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy();
});
