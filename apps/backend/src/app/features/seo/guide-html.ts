import { GuideInline, guideBlocks } from '@ecotrivia/shared-utility';
import { esc } from './render-html';

/** One run of a guide's text as HTML (links were checked by the parser: site paths or https only). */
const inline = (runs: GuideInline[]) =>
  runs
    .map((r) => {
      if (r.bold) return `<strong>${esc(r.text)}</strong>`;
      if (r.href) return `<a href="${esc(r.href)}"${r.href.startsWith('/') ? '' : ' rel="noopener"'}>${esc(r.text)}</a>`;
      return esc(r.text);
    })
    .join('');

/** A guide's body as plain HTML, the same blocks the store's GuideBody draws. */
export function guideBodyHtml(body: string): string {
  return guideBlocks(body)
    .map((b) => {
      if (b.type === 'p') return `<p>${inline(b.inline)}</p>`;
      if (b.type === 'ul') return `<ul>${b.items.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`;
      return `<${b.type} id="${esc(b.id)}">${esc(b.text)}</${b.type}>`;
    })
    .join('');
}
