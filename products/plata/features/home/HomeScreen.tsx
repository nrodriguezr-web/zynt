import { useState } from 'react';

import { AppCard, AppHeader, BottomSheet, List, ListRow, Row, Screen, SectionHead, Stack, Stat, type IconName } from '@lab/kit';

import type { HomeRow } from './home.adapter';
import { useHome } from './use-home';

const ICON: Record<HomeRow['category'], IconName> = { food: 'cart', transport: 'car', coffee: 'coffee', housing: 'home', salary: 'briefcase' };

export function HomeScreen() {
  const home = useHome();
  const [open, setOpen] = useState<HomeRow | null>(null);
  return (
    <Screen header={<AppHeader brand="Plata" />}>
      <AppCard>
        <Stat size="lg" label="Patrimonio hoy" value={home.worth.value} meta={home.worth.change} />
      </AppCard>
      <AppCard>
        <Row equal>
          <Stat label="Ingresos del mes" value={home.income} />
          <Stat label="Gastado este mes" value={home.spent} />
        </Row>
      </AppCard>
      <AppCard>
        <Stat label="Puedes gastar" value={home.free.value} meta={home.free.meta} tone={home.free.tone} />
      </AppCard>
      <Stack>
        <SectionHead title="Recientes" />
        <AppCard>
          <List>
            {home.recent.map((row) => (
              <ListRow
                key={row.id}
                icon={ICON[row.category]}
                title={row.title}
                subtitle={row.when}
                end={row.end}
                endTone={row.incoming ? 'good' : 'ink'}
                onPress={() => setOpen(row)}
              />
            ))}
          </List>
        </AppCard>
      </Stack>
      <BottomSheet open={open !== null} title={open?.title ?? ''} closeLabel="Cerrar" onClose={() => setOpen(null)}>
        <List>
          <ListRow title="Valor" end={open?.end} />
          <ListRow title="Categoría" end={open?.categoryName} />
          <ListRow title="Fecha" end={open?.when} />
        </List>
      </BottomSheet>
    </Screen>
  );
}
