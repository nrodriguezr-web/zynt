import {
  AppCard, AppHeader, Button, EmptyState, HScroll, IconButton, IconLine, ListRow, MoreText,
  PersonCard, PriceBar, ReviewCard, Screen, SectionHead, Stack, Steps, Text,
} from '@lab/kit';

import { useMentor } from './use-mentor';

export function MentorScreen() {
  const { view, words: w, flight, openSaved, openBook, openHome } = useMentor();
  if (!view) {
    return (
      <Screen header={<AppHeader title={w.mentor ?? ''} onBack={flight.leave} backLabel={w.back} />}>
        <EmptyState title={w.mentorNotFound ?? ''} text={w.mentorNotFoundText ?? ''} />
        <Button variant="outline" fullWidth onPress={openHome}>{w.seeMentors ?? ''}</Button>
      </Screen>
    );
  }
  const heart = <IconButton icon="heart" label={w.savedMentors ?? ''} onPress={openSaved} />;
  const book = <Button onPress={openBook}>{w.book ?? ''}</Button>;
  return (
    <Screen
      flight={flight}
      header={<AppHeader title={view.name} titleOnScroll onBack={flight.leave} backLabel={w.back} actions={heart} />}
      lead={<PersonCard name={view.name} role={view.role} org={view.org} meta={view.meta} tone={view.tone} rating={view.rating} ratingNote={view.sessions} verified={w.verified} />}
      footer={<PriceBar price={view.price} note={view.priceNote} label={view.change} onPress={openBook} action={book} />}
    >
      <Stack>
        <SectionHead title={w.yourSession ?? ''} />
        <AppCard outline label={view.change} onPress={openBook}>
          <ListRow icon="calendar" title={view.when} subtitle={view.call} end={w.change} endTone="link" />
        </AppCard>
        <Stack gap="sm">
          <IconLine icon="globe">{view.languages}</IconLine>
          <IconLine icon="check" tone="good">{view.reschedule}</IconLine>
        </Stack>
      </Stack>
      <Stack>
        <SectionHead title={view.aboutTitle} />
        <MoreText moreLabel={w.readMore ?? ''}>{view.bio}</MoreText>
        <AppCard outline title={w.howIGotHere}>
          <Steps steps={view.path} nowLabel={w.now ?? ''} tone={view.tone} />
        </AppCard>
      </Stack>
      <Stack>
        <SectionHead title={view.reviewsTitle} />
        <HScroll label={view.reviewsTitle}>
          {view.reviews.map((r) => (
            <ReviewCard key={r.author} author={r.author} about={r.about} date={r.date} stars={5} starsLabel={w.reviewStars?.replace('{n}', '5') ?? ''}>{r.text}</ReviewCard>
          ))}
        </HScroll>
      </Stack>
      <Text variant="caption" tone="muted" align="center">{w.mentorFootnote ?? ''}</Text>
    </Screen>
  );
}
