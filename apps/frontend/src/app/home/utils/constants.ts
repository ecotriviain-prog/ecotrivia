import type { IconButtonVariant, IconName } from '@/components';

export const HERO_COPY = {
  eyebrow: 'New season, new growth',
  title: 'Everything your garden needs, in one place.',
  subtitle:
    'Handpicked planters, tools, seeds and decor for balconies, backyards and everything in between.',
};

export const HERO_STATS = [
  { value: '2,500+', label: 'Products' },
  { value: '4.8★', label: 'Avg. rating' },
];

export interface WhyUsItem { icon: IconName; tone: IconButtonVariant; title: string; text: string }

/** Fixed tiles. Delivery, returns and the plant guarantee are added from store settings, only when on. */
export const WHY_US: WhyUsItem[] = [
  { icon: 'sprout', tone: 'secondary', title: 'Gardener-tested', text: 'Every product is tried in real gardens before it makes the shelf.' },
  { icon: 'chat', tone: 'tertiary', title: 'Plant-care help', text: 'Free advice from our team on what to plant and how to care for it.' },
];
