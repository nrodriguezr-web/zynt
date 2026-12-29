// Where the data comes from. Sample data until the prototype is approved.
export interface HomeData {
  items: { id: string; name: string; amount: number }[];
}

export function loadHome(): HomeData {
  return { items: [{ id: '1', name: 'Ejemplo', amount: 3 }] };
}
