import { AppCard, AppHeader, List, ListRow, Screen } from '@lab/kit';

import { useHome } from './use-home';

export function HomeScreen() {
  const home = useHome();
  return (
    <Screen header={<AppHeader title="Home" />}>
      <AppCard>
        <List>
          {home.rows.map((row) => (
            <ListRow key={row.id} title={row.title} end={row.end} />
          ))}
        </List>
      </AppCard>
    </Screen>
  );
}
