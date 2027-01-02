import { closeSheet, forget, getSession, logIn, lookAround, withAccount } from './session';

beforeEach(forget);

it('does it at once with an account, and asks for one without it', () => {
  const then = jest.fn();
  withAccount({ who: 'Ana', then });
  expect(then).not.toHaveBeenCalled();
  expect(getSession().sheet).toMatchObject({ who: 'Ana', open: true });
  logIn({ name: 'Laura', email: 'laura@email.com' });
  withAccount({ who: 'Ana', then });
  expect(then).toHaveBeenCalledTimes(1);
});

it('keeps the words of a closed sheet, and each opening is a new one', () => {
  withAccount({ who: 'Ana', then: jest.fn() });
  const first = getSession().sheet?.id;
  closeSheet();
  expect(getSession().sheet).toMatchObject({ who: 'Ana', open: false });
  withAccount({ who: 'Luis', then: jest.fn() });
  expect(getSession().sheet).toMatchObject({ who: 'Luis', open: true });
  expect(getSession().sheet?.id).not.toBe(first);
});

it('forgets everything', () => {
  lookAround();
  logIn({ name: '', email: 'laura@email.com' });
  forget();
  expect(getSession()).toEqual({ user: null, looking: false, sheet: null });
});
