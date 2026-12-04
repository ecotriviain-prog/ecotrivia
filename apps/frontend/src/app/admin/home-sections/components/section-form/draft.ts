import {
  AdminHomeSection,
  ComparisonCell,
  HOME_SECTION_SPECS,
  HomeSectionConfig,
  HomeSectionInput,
  HomeSectionKind,
  HomeSectionPage,
  HomeSectionTone,
  MediaAsset,
} from '@ecotrivia/shared-utility';

/** One item while editing: images as uploaded assets, every text field as a string. */
export interface DraftItem {
  key: string;
  image?: MediaAsset;
  mobileImage?: MediaAsset;
  title: string;
  text: string;
  linkUrl: string;
  linkLabel: string;
  city: string;
  rating: string;
  cells: ComparisonCell[];
}

export interface Draft {
  kind: HomeSectionKind;
  page: HomeSectionPage;
  title: string;
  subtitle: string;
  tone: HomeSectionTone;
  isActive: boolean;
  config: HomeSectionConfig;
  items: DraftItem[];
}

let seq = 0;
export const newKey = () => `item-${++seq}`;

export const emptyItem = (columns = 0): DraftItem => ({
  key: newKey(),
  title: '', text: '', linkUrl: '', linkLabel: '', city: '', rating: '5',
  cells: Array.from({ length: columns }, (_, k) => ({ mark: k === 0 ? 'YES' : 'NO' })),
});

/** A new section of this kind, with sensible starting values. */
export function newDraft(kind: HomeSectionKind, page: HomeSectionPage): Draft {
  const spec = HOME_SECTION_SPECS[kind];
  const config: HomeSectionConfig =
    kind === 'PRODUCTS' ? { source: 'FEATURED', limit: 8 }
    : kind === 'BANNERS' ? { layout: 'TILES' }
    : kind === 'SPLIT' ? { imageSide: 'LEFT' }
    : kind === 'COMPARISON' ? { columns: ['', ''] }
    : {};
  const columns = config.columns?.length ?? 0;
  return {
    kind, page, title: '', subtitle: '', tone: spec.defaultTone, isActive: true, config,
    items: Array.from({ length: kind === 'BANNERS' ? 2 : spec.minItems }, () => emptyItem(columns)),
  };
}

export function draftOf(s: AdminHomeSection): Draft {
  return {
    kind: s.kind,
    page: s.page,
    title: s.title ?? '',
    subtitle: s.subtitle ?? '',
    tone: s.tone,
    isActive: s.isActive,
    config: { ...s.config },
    items: s.items.map((i) => ({
      key: newKey(),
      image: i.image,
      mobileImage: i.mobileImage,
      title: i.title ?? '',
      text: i.text ?? '',
      linkUrl: i.linkUrl ?? '',
      linkLabel: i.linkLabel ?? '',
      city: i.city ?? '',
      rating: String(i.rating ?? 5),
      cells: i.cells ?? [],
    })),
  };
}

/** What the API takes; the shared cleaner trims and drops fields the kind doesn't use. */
export const inputOf = (d: Draft): HomeSectionInput => ({
  kind: d.kind,
  page: d.page,
  title: d.title,
  subtitle: d.subtitle,
  tone: d.tone,
  isActive: d.isActive,
  config: d.config,
  items: d.items.map((i) => ({
    imageId: i.image?.id ?? null,
    mobileImageId: i.mobileImage?.id ?? null,
    title: i.title,
    text: i.text,
    linkUrl: i.linkUrl,
    linkLabel: i.linkLabel,
    city: i.city,
    rating: Number(i.rating),
    cells: i.cells,
  })),
});
