import { slugify } from './slugify';

/**
 * A guide's body is plain text with a little formatting, so the store and the server's page copy
 * show it the same way and nothing in it can run as HTML:
 *
 *   ## Heading            ### Smaller heading
 *   - list item           (a run of "- " lines is one list)
 *   **bold**              [link text](/products/snake-plant)  (our own pages or https:// only)
 *
 * Paragraphs are separated by a blank line.
 */
export interface GuideInline {
  text: string;
  bold?: boolean;
  /** A site path ("/collections/…") or an https:// address. */
  href?: string;
}

export type GuideBlock =
  | { type: 'h2' | 'h3'; text: string; id: string }
  | { type: 'p'; inline: GuideInline[] }
  | { type: 'ul'; items: GuideInline[][] };

/** Our own pages ("/…" but not "//…") or https addresses; anything else stays plain text. */
export const isSafeGuideHref = (href: string): boolean => /^\/(?!\/)\S*$/.test(href) || /^https:\/\/[^\s]+$/.test(href);

/** **bold**, or [text](address) where the address may hold one level of brackets (Wikipedia links). */
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;

export function guideInline(text: string): GuideInline[] {
  const out: GuideInline[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ text: text.slice(last, at) });
    if (m[1] !== undefined) out.push({ text: m[1], bold: true });
    else if (isSafeGuideHref(m[3])) out.push({ text: m[2], href: m[3] });
    else out.push({ text: m[2] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.filter((r) => r.text);
}

export function guideBlocks(body: string): GuideBlock[] {
  const blocks: GuideBlock[] = [];
  const ids = new Set<string>();
  const headingId = (text: string) => {
    const base = slugify(text) || 'section';
    let id = base;
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
    ids.add(id);
    return id;
  };
  let para: string[] = [];
  let list: GuideInline[][] | undefined;
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', inline: guideInline(para.join(' ')) });
    para = [];
    if (list) blocks.push({ type: 'ul', items: list });
    list = undefined;
  };

  for (const raw of body.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const item = /^[-*]\s+(.+)$/.exec(line);
    if (!line) flush();
    else if (heading) {
      flush();
      const text = heading[2].replace(/\s*#+$/, '').trim();
      blocks.push({ type: heading[1].length === 2 ? 'h2' : 'h3', text, id: headingId(text) });
    } else if (item) {
      if (para.length) flush();
      (list ??= []).push(guideInline(item[1]));
    } else {
      if (list) flush();
      para.push(line);
    }
  }
  flush();
  return blocks;
}

/** Words in a guide (formatting marks aside). */
export const guideWordCount = (body: string): number =>
  body.replace(/\]\([^)]*\)/g, ']').replace(/[#*[\]-]/g, ' ').split(/\s+/).filter(Boolean).length;

/** Reading time at about 200 words a minute, at least one. */
export const guideReadMinutes = (body: string): number => Math.max(1, Math.round(guideWordCount(body) / 200));
