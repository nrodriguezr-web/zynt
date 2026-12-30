import {
  AppHeader, Banner, Button, CategoryStrip, EmptyState, FilterChip, FilterSheet, HScroll, IconButton,
  PersonCard, Row, Screen, ScreenMark, Search, SectionHead, Stack, Text,
} from '@lab/kit';

import { useHome } from './use-home';

export function HomeScreen() {
  const home = useHome();
  const { view } = home;
  const w = view.words;
  const heart = <IconButton icon="heart" label={w.savedMentors ?? ''} variant="outline" onPress={home.openSaved} />;
  return (
    <Screen ref={home.screen} glow soft tabBar header={<AppHeader brand="Mentu" actions={heart} />}>
      <Search value={home.query} onChange={home.search} placeholder={w.search ?? ''} label={w.searchLabel ?? ''} clearLabel={w.clearSearch ?? ''} />
      <CategoryStrip
        items={view.industries}
        current={home.industry}
        onChange={home.pickIndustry}
        label={w.filtersAndIndustries ?? ''}
        filters={{ text: w.filters ?? '', label: view.filtersLabel, count: view.filterCount, onPress: home.openSheet }}
      />
      {view.chips.length ? (
        <Row gap="sm" wrap>
          {view.chips.map((chip) => (
            <FilterChip key={chip.key} label={chip.label} onRemove={() => home.remove(chip.area, chip.option)}>{chip.text}</FilterChip>
          ))}
          <Button variant="text" size="sm" onPress={home.clearFilters}>{w.clearAll ?? ''}</Button>
        </Row>
      ) : null}
      {view.banners.length ? (
        <HScroll label={w.highlights ?? ''}>
          {view.banners.map((b) => (
            <Banner key={b.key} tone={b.tone} icon={b.icon} title={b.title} onPress={() => home.banner(b.action)}>{b.text}</Banner>
          ))}
        </HScroll>
      ) : null}
      <ScreenMark name="list">
        <Stack gap="xs">
          <SectionHead title={view.title} />
          <Text tone="muted">{view.count}</Text>
        </Stack>
      </ScreenMark>
      {view.empty ? (
        <Stack>
          <EmptyState title={w.emptyTitle ?? ''} text={w.emptyText ?? ''} />
          <Button variant="outline" fullWidth onPress={home.clearAll}>{w.clearSearchAndFilters ?? ''}</Button>
        </Stack>
      ) : (
        <Stack>
          {view.cards.map((c) => (
            <PersonCard key={c.id} flight={c.id} name={c.name} role={c.role} org={c.org} meta={c.meta} price={c.price} priceNote={c.priceNote} label={c.label} tone={c.tone} tags={c.tags} onPress={() => home.openMentor(c.id)} />
          ))}
          {view.more ? <Button variant="outline" fullWidth onPress={home.more}>{view.more}</Button> : null}
        </Stack>
      )}
      <Text variant="caption" tone="muted" align="center">{w.footnote ?? ''}</Text>
      <FilterSheet
        open={home.sheet}
        title={w.filters ?? ''}
        areas={view.areas}
        onToggle={home.toggle}
        onClear={home.clearFilters}
        onApply={home.closeSheet}
        onClose={home.closeSheet}
        clearLabel={w.clearAll ?? ''}
        applyLabel={view.apply}
        closeLabel={w.close ?? ''}
      />
    </Screen>
  );
}
