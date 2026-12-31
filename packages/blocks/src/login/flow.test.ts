import { reduce, RESEND_SECONDS, start, userOf, type Flow, type FlowConfig, type FlowEvent } from './flow';

type Simple = Exclude<FlowEvent['type'], 'type'>;
const on: FlowConfig = { passwords: true, google: true, device: true };
const run = (events: (Simple | FlowEvent)[], from: Flow = start(null), config = on) =>
  events.reduce<Flow>((s, e) => reduce(s, (typeof e === 'string' ? { type: e } : e) as FlowEvent, config), from);
const type = (field: 'email' | 'name' | 'code' | 'password', value: string): FlowEvent => ({ type: 'type', field, value });
const atCode = ['useEmail', type('email', ' ana@mail.co '), 'sendCode', 'codeSent'] as const;

it('R1: a new email gets a code, a name and the face offer', () => {
  let s = run(['useEmail', type('email', ' ana@mail.co '), 'sendCode']);
  expect(s).toMatchObject({ busy: 'sendCode', email: 'ana@mail.co' });
  s = run(['codeSent', type('code', '123456')], s);
  expect(s.busy).toBe('checkCode');
  s = run([{ type: 'codeOk', isNew: true }], s);
  expect(s.step).toBe('name');
  s = run([type('name', 'Ana'), 'saveName'], s);
  expect(s.step).toBe('device');
  expect(run(['turnOnDevice', 'deviceAdded'], s).step).toBe('done');
});

it('R1: a known email skips the name', () => {
  expect(run([...atCode, type('code', '123456'), { type: 'codeOk', isNew: false, name: 'Ana' }]).step).toBe('device');
});

it('R2: a wrong email never sends', () => {
  expect(run(['useEmail', type('email', 'ana@'), 'sendCode'])).toMatchObject({ error: 'email', busy: null });
});

it('R3: the sixth digit sends the code, and pasted text is cleaned', () => {
  expect(run([...atCode, type('code', '12345')]).busy).toBeNull();
  expect(run([...atCode, type('code', '123 456')]).busy).toBe('checkCode');
});

it('R4: a wrong code keeps the person there, and typing clears the error', () => {
  const s = run([...atCode, type('code', '000000'), 'codeBad']);
  expect(s).toMatchObject({ step: 'code', error: 'code' });
  expect(run([type('code', '1')], s).error).toBeNull();
});

it('R5: another code can be asked for after a minute', () => {
  const s = run([...atCode]);
  expect(s.wait).toBe(RESEND_SECONDS);
  expect(run(Array<Simple>(RESEND_SECONDS).fill('second'), s).wait).toBe(0);
});

it('R6: Google signs in without a code or a name', () => {
  expect(run(['google', { type: 'googleOk', name: 'Ana' }]).step).toBe('device');
});

it('R6: closing the Google window is not an error', () => {
  expect(run(['google', 'cancelled'])).toMatchObject({ step: 'welcome', error: null, busy: null });
});

it('R6: with Google off there is no way in to it', () => {
  expect(run(['google'], start(null), { ...on, google: false }).busy).toBeNull();
});

it('R7: face or fingerprint is offered once', () => {
  expect(run(['google', { type: 'googleOk' }, 'notNow'])).toMatchObject({ step: 'done', asked: true });
  expect(run(['google', { type: 'googleOk' }], start({ asked: true })).step).toBe('done');
  expect(run(['google', { type: 'googleOk' }], start(null), { ...on, device: false }).step).toBe('done');
});

it('R8: coming back starts on Welcome back; a face not recognized offers the code', () => {
  const me = start({ email: 'ana@mail.co', name: 'Ana', device: true });
  expect(me.step).toBe('back');
  const s = run(['useDevice', 'deviceBad'], me);
  expect(s.error).toBe('device');
  expect(run(['emailMeACode', 'codeSent'], s).step).toBe('code');
  expect(run(['otherAccount'], s).email).toBe('');
});

it('R10: forgot the password: a code signs in, a new password is optional', () => {
  const s = run([...atCode, 'usePassword', 'forgot', 'codeSent', type('code', '123456'), { type: 'codeOk' }]);
  expect(s.step).toBe('newPassword');
  expect(run(['keepCodes'], s).step).toBe('device');
  expect(run([type('password', 'abc'), 'savePassword'], s).error).toBe('short');
});

it('R10: with passwords off there is no way in to them', () => {
  expect(run([...atCode, 'usePassword'], start(null), { ...on, passwords: false }).step).toBe('code');
});

it('R11: offline keeps what was typed', () => {
  expect(run(['useEmail', type('email', 'ana@mail.co'), 'sendCode', 'offline'])).toMatchObject({ error: 'offline', email: 'ana@mail.co', step: 'email' });
});

it('R11: a code sent without connection can be retried', () => {
  const s = run([...atCode, type('code', '123456'), 'offline']);
  expect(s.code).toBe('123456');
  expect(run(['retryCode'], s).busy).toBe('checkCode');
});

it('R11: a new code that could not be sent leaves no old code to retry', () => {
  expect(run([...atCode, type('code', '000000'), 'codeBad', 'emailMeACode', 'offline'])).toMatchObject({ step: 'code', code: '', error: 'offline' });
});

it('R12: a second tap while busy does nothing, and neither does typing', () => {
  const s = run(['google']);
  expect(run(['google'], s)).toBe(s);
  const sending = run(['useEmail', type('email', 'ana@mail.co'), 'sendCode']);
  expect(run([type('email', 'otra@mail.co')], sending)).toBe(sending);
});

it('passwords and codes are gone once signed in', () => {
  const s = run([...atCode, 'usePassword', type('password', 'arepa con queso'), 'logIn', 'passwordOk']);
  expect(s.password + s.code).toBe('');
});

it('someone is in only after the service says yes', () => {
  expect(userOf(run([...atCode, type('code', '123456')]))).toBeNull();
  expect(userOf(run([...atCode, type('code', '123456'), { type: 'codeOk', isNew: true }, type('name', 'An')]))).toEqual({ email: 'ana@mail.co', name: '' });
});
