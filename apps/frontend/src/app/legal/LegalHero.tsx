import { ReactNode } from 'react';
import { DECOR, Heading, Icon } from '@/components';
import { Hero, HeroPhoto, HeroText, Intro, Updated } from './LegalHero.style';

interface Props {
  title: string;
  tagline: string;
  /** e.g. "18 December 2026". */
  updated: string;
  /** The opening paragraph under the date. */
  children: ReactNode;
}

/** The banner, "Last updated" line and opening paragraph shared by the privacy policy and terms. */
export function LegalHero({ title, tagline, updated, children }: Props) {
  return (
    <>
      <Hero>
        <HeroPhoto aria-hidden>
          <source media="(max-width: 600px)" srcSet={DECOR.cartHeroSmall} />
          <img src={DECOR.cartHero} srcSet={`${DECOR.cartHeroSmall} 900w, ${DECOR.cartHero} 1800w`} sizes="65vw" alt="" />
        </HeroPhoto>
        <HeroText>
          <Heading level={1} variant="displaySm">{title}</Heading>
          <p>{tagline}</p>
        </HeroText>
      </Hero>
      <Intro>
        <Updated><Icon name="calendar" size={18} /> Last updated {updated}</Updated>
        <p>{children}</p>
      </Intro>
    </>
  );
}
