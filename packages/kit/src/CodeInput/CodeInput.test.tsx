import { fireEvent, render, screen } from '@testing-library/react-native';

import { CodeInput } from './CodeInput';

const boxes = () => screen.getAllByTestId('code-box', { includeHiddenElements: true });

it('draws one digit in each of the six boxes', async () => {
  await render(<CodeInput label="Código" value="4821" onChange={jest.fn()} />);
  expect(boxes()).toHaveLength(6);
  ['4', '8', '2', '1', '', ''].forEach((digit, i) => expect(boxes()[i]).toHaveTextContent(digit));
});

it('keeps only six digits of what is typed or pasted', async () => {
  const onChange = jest.fn();
  await render(<CodeInput label="Código" value="" onChange={onChange} />);
  await fireEvent.changeText(screen.getByLabelText('Código'), 'Tu código: 482 193 7');
  expect(onChange).toHaveBeenCalledWith('482193');
});

it('is a field that the phone can fill', async () => {
  await render(<CodeInput label="Código" value="" onChange={jest.fn()} focusOnOpen />);
  expect(screen.getByLabelText('Código').props).toMatchObject({ autoFocus: true });
  expect(JSON.stringify(screen.getByLabelText('Código').props)).toMatch(/oneTimeCode|sms-otp|one-time-code/);
});

it('says what is wrong', async () => {
  await render(<CodeInput label="Código" value="000000" onChange={jest.fn()} error="Ese código no coincide" />);
  expect(screen.getByText('Ese código no coincide')).toBeTruthy();
});

it('starts over with what is new when the boxes were already full', async () => {
  const onChange = jest.fn();
  await render(<CodeInput label="Código" value="000000" onChange={onChange} error="Ese código no coincide" />);
  await fireEvent.changeText(screen.getByLabelText('Código'), '0000004');
  expect(onChange).toHaveBeenLastCalledWith('4');
  await fireEvent.changeText(screen.getByLabelText('Código'), '000000482 193');
  expect(onChange).toHaveBeenLastCalledWith('482193');
});
