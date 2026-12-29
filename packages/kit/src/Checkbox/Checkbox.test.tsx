import { fireEvent, render, screen } from '@testing-library/react-native';

import { Checkbox } from './Checkbox';

it('turns on and off from anywhere on its line', async () => {
  const onChange = jest.fn();
  await render(<Checkbox checked={false} count={51} onChange={onChange}>Plan de carrera</Checkbox>);
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Plan de carrera, 51', checked: false }));
  expect(onChange).toHaveBeenLastCalledWith(true);
  await screen.rerender(<Checkbox checked count={51} onChange={onChange}>Plan de carrera</Checkbox>);
  await fireEvent.press(screen.getByRole('checkbox', { checked: true }));
  expect(onChange).toHaveBeenLastCalledWith(false);
});

it('stays picked when it is a single choice', async () => {
  const onChange = jest.fn();
  await render(<Checkbox kind="one" checked onChange={onChange}>Cualquiera</Checkbox>);
  await fireEvent.press(screen.getByRole('radio', { name: 'Cualquiera', checked: true }));
  expect(onChange).toHaveBeenCalledWith(true);
});

it('does nothing when disabled', async () => {
  const onChange = jest.fn();
  await render(<Checkbox checked={false} count={0} disabled onChange={onChange}>Aplicar a un MBA</Checkbox>);
  await fireEvent.press(screen.getByRole('checkbox', { disabled: true }));
  expect(onChange).not.toHaveBeenCalled();
});
