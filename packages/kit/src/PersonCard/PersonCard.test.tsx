import { fireEvent, render, screen } from '@testing-library/react-native';

import { PersonCard } from './PersonCard';

const person = { role: 'Assistant Brand Manager', org: 'AB InBev', meta: 'São Paulo · 3 años', price: '$55.000', priceNote: '30 min', label: 'Abrir perfil' };

it('shows who they are, their topics, and opens', async () => {
  const onPress = jest.fn();
  await render(<PersonCard {...person} name="Mariana Costa" tags={[{ label: 'Plan de carrera', matched: true }, { label: 'Entender el cargo' }]} onPress={onPress} />);
  for (const words of ['Mariana Costa', 'AB InBev', 'São Paulo · 3 años', '$55.000 · 30 min', 'Plan de carrera', 'Entender el cargo']) expect(screen.getByText(words)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Abrir perfil' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it.each([['Mariana Costa', 'MC'], ['Ana María Ruiz', 'AR'], ['Óscar', 'Ó']])('without a photo, %s is %s', async (name, initials) => {
  await render(<PersonCard {...person} name={name} onPress={jest.fn()} />);
  expect(screen.getByText(initials)).toBeTruthy();
  expect(screen.queryByTestId('person-photo')).toBeNull();
});

it('shows the photo when there is one', async () => {
  await render(<PersonCard {...person} name="Mariana Costa" photo="https://example.com/m.jpg" onPress={jest.fn()} />);
  expect(screen.getByTestId('person-photo').props.source).toEqual({ uri: 'https://example.com/m.jpg' });
});

it("on the person's own screen it is not a button and shows why to trust them", async () => {
  await render(<PersonCard name="Mariana Costa" role={person.role} org={person.org} meta={person.meta} rating="4.7" ratingNote="12 sesiones" verified="Perfil verificado" />);
  for (const words of ['4.7', '· 12 sesiones', 'Perfil verificado']) expect(screen.getByText(words)).toBeTruthy();
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.queryByText(/30 min/)).toBeNull();
});
