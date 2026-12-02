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
  { value: '24h', label: 'Dispatch' },
];

export const WHY_US: { icon: IconName; tone: IconButtonVariant; title: string; text: string }[] = [
  { icon: 'truck', tone: 'primary', title: 'Fast delivery', text: 'Dispatched in 24 hours, with free shipping on bigger orders.' },
  { icon: 'sprout', tone: 'secondary', title: 'Gardener-tested', text: 'Every product is tried in real gardens before it makes the shelf.' },
  { icon: 'returns', tone: 'tertiaryDeep', title: 'Easy returns', text: 'Changed your mind? Return within 15 days, no questions asked.' },
  { icon: 'chat', tone: 'tertiary', title: 'Plant-care help', text: 'Free advice from our team on what to plant and how to care for it.' },
];
