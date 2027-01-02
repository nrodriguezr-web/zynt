import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from '@lab/kit';

import { forget, getSession, lookAround } from '../../shared/session';
import { WelcomeScreen } from './WelcomeScreen';

const mockRouter = { replace: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

const realFormat = Intl.DateTimeFormat.prototype;
const locale = (name: string) => jest.spyOn(realFormat, 'resolvedOptions').mockReturnValue({ locale: name } as Intl.ResolvedDateTimeFormatOptions);
const show = (needsAccount?: boolean) => render(<WelcomeScreen needsAccount={needsAccount}><Text>Adentro</Text></WelcomeScreen>);
const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  forget();
  locale('es-CO');
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('R1: without an account I see the welcome, and looking around shows the app', async () => {
  await show();
  expect(screen.getByText('Habla con alguien que ya tiene el trabajo que quieres')).toBeTruthy();
  expect(screen.queryByText('Adentro')).toBeNull();
  await tap('Mirar primero');
  expect(screen.getByText('Adentro')).toBeTruthy();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

it('R1: logging in shows the app', async () => {
  await show();
  await tap('Continuar con Google');
  await act(async () => void (await jest.advanceTimersByTimeAsync(700)));
  await tap('Ahora no');
  expect(screen.getByText('Adentro')).toBeTruthy();
  expect(getSession().user).toEqual({ name: 'Laura', email: 'laura@email.com' });
});

it('R4: Book asks for an account even when I was looking around, and leaving goes to Home', async () => {
  lookAround();
  await show(true);
  expect(screen.queryByText('Adentro')).toBeNull();
  await tap('Mirar primero');
  expect(mockRouter.replace).toHaveBeenCalledWith('/');
});

it('R5: any phone that is not in Spanish reads English', async () => {
  locale('fr-FR');
  await show();
  expect(screen.getByText('Talk to someone who has the job you want')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Continue with email' })).toBeTruthy();
});
