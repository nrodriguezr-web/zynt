import { useEffect, type ReactNode } from 'react';
import { Keyboard } from 'react-native';

import { Button, CodeInput, GoogleButton, Icon, Input, Text } from '@lab/kit';

import { CODE_LENGTH, type Flow, type FlowEvent, type Step } from './flow';
import { problemOf } from './head';
import { fill, type LoginWords } from './words';

export interface LoginStepProps {
  state: Flow;
  send: (event: FlowEvent) => void;
  words: LoginWords;
  /** Offers Google. */
  google: boolean;
  /** The way out of the first step without logging in. */
  leave?: { label: string; onPress: () => void };
}

const FACE = 40;
const FIELDS: Step[] = ['email', 'code', 'name'];
const BODIES: Partial<Record<Step, (props: LoginStepProps) => ReactNode>> = { email: Email, code: Code, name: Name, device: Device };

/** One step of the login, without its title: what people type and tap. Goes straight inside AuthLayout or BottomSheet, which space it. */
export function LoginStep(props: LoginStepProps) {
  const { step } = props.state;
  const Body = BODIES[step] ?? Welcome;
  // The step that is leaving still has the keyboard. If this one has no field, it goes now, so the panel moves once.
  useEffect(() => {
    if (!FIELDS.includes(step)) Keyboard.dismiss();
  }, [step]);
  return <Body {...props} />;
}

function Welcome({ state: s, send, words: w, google, leave }: LoginStepProps) {
  const problem = problemOf(s, w);
  const busy = Boolean(s.busy);
  return (
    <>
      {problem ? <Text variant="captionSm" tone="bad">{problem}</Text> : null}
      {google ? <GoogleButton loading={s.busy === 'google'} onPress={() => send({ type: 'google' })}>{w.google}</GoogleButton> : null}
      <Button variant="outline" icon="mail" fullWidth disabled={busy} onPress={() => send({ type: 'useEmail' })}>{w.withEmail}</Button>
      {leave ? <Button variant="text" fullWidth onPress={leave.onPress}>{leave.label}</Button> : null}
      <Text variant="captionSm" tone="muted" align="center">{fill(w.legal, { terms: w.terms, privacy: w.privacy })}</Text>
    </>
  );
}

const lost = (s: Flow) => s.error === 'offline' || s.error === 'failed';

function Email({ state: s, send, words: w }: LoginStepProps) {
  const submit = () => send({ type: 'sendCode' });
  return (
    <>
      <Input kind="email" label={w.email} placeholder={w.emailExample} value={s.email} error={problemOf(s, w)} focusOnOpen onChange={(value) => send({ type: 'type', field: 'email', value })} onSubmit={submit} />
      <Button fullWidth loading={Boolean(s.busy)} onPress={submit}>{lost(s) ? w.tryAgain : w.sendCode}</Button>
    </>
  );
}

function Code(props: LoginStepProps) {
  const { state: s, send, words: w } = props;
  return (
    <>
      <CodeInput label={w.codeLabel} value={s.code} error={problemOf(s, w)} focusOnOpen onChange={(value) => send({ type: 'type', field: 'code', value })} />
      <CodeHelp {...props} />
    </>
  );
}

/** Under the code: what is happening, or how to get another one. */
function CodeHelp({ state: s, send, words: w }: LoginStepProps) {
  if (lost(s)) return <Button variant="text" fullWidth onPress={() => send({ type: s.code.length === CODE_LENGTH ? 'retryCode' : 'emailMeACode' })}>{w.tryAgain}</Button>;
  if (s.busy === 'checkCode' || s.wait > 0) {
    return <Text variant="caption" tone="muted" align="center" tabular>{s.busy ? w.checking : fill(w.wait, { n: s.wait })}</Text>;
  }
  return (
    <>
      <Text variant="caption" tone="muted" align="center">{w.noCode}</Text>
      <Button variant="text" fullWidth loading={Boolean(s.busy)} onPress={() => send({ type: 'emailMeACode' })}>{w.newCode}</Button>
    </>
  );
}

function Name({ state: s, send, words: w }: LoginStepProps) {
  const submit = () => send({ type: 'saveName' });
  return (
    <>
      <Input label={w.name} value={s.name} focusOnOpen onChange={(value) => send({ type: 'type', field: 'name', value })} onSubmit={submit} />
      <Button fullWidth onPress={submit}>{w.continue}</Button>
      <Button variant="text" fullWidth onPress={() => send({ type: 'skipName' })}>{w.skip}</Button>
    </>
  );
}

function Device({ state: s, send, words: w }: LoginStepProps) {
  const problem = problemOf(s, w);
  return (
    <>
      <Icon name="faceScan" size={FACE} />
      {problem ? <Text variant="captionSm" tone="bad">{problem}</Text> : null}
      <Button fullWidth loading={Boolean(s.busy)} onPress={() => send({ type: 'turnOnDevice' })}>{w.turnOn}</Button>
      <Button variant="text" fullWidth disabled={Boolean(s.busy)} onPress={() => send({ type: 'notNow' })}>{w.notNow}</Button>
    </>
  );
}
