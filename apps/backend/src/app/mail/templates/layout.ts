/**
 * The shared email frame: logo header, white card, footer. Tables and inline styles only, because
 * that is what Gmail, Outlook and phone mail apps all draw the same way. 600px wide, shrinking on phones.
 */

export const C = {
  green: '#234B35',
  greenDark: '#0B3823',
  greenSoft: '#E8F6DC',
  page: '#F5F8F1',
  card: '#FFFFFF',
  line: '#DEE4DB',
  text: '#181D19',
  soft: '#414942',
  muted: '#727972',
  terracotta: '#8D4B2B',
};

const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
const SERIF = `Georgia, 'Times New Roman', serif`;

/** Escapes text for HTML (names, addresses, gift notes are typed by shoppers). */
export const esc = (s: string | number | undefined | null) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] as string);

/** A finished email: subject, HTML and a plain-text copy for mail apps that prefer it. */
export interface Email {
  subject: string;
  html: string;
  text: string;
}

export interface Brand {
  /** https://ecotrivia.in */
  site: string;
}

export const heading = (text: string) =>
  `<h1 style="margin:0 0 8px;font-family:${SERIF};font-size:26px;line-height:1.25;font-weight:normal;color:${C.text};">${text}</h1>`;

export const para = (html: string, opts: { muted?: boolean; size?: number } = {}) =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:${opts.size ?? 15}px;line-height:1.55;color:${opts.muted ? C.muted : C.soft};">${html}</p>`;

export const button = (label: string, href: string) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
  <tr><td style="background:${C.green};border-radius:4px;">
    <a href="${esc(href)}" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;">${esc(label)}</a>
  </td></tr>
</table>`;

export const sectionTitle = (text: string) =>
  `<p style="margin:24px 0 8px;font-family:${FONT};font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:700;color:${C.muted};">${esc(text)}</p>`;

/** A soft green panel, e.g. for tracking details or a gift note. */
export const panel = (html: string) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">
  <tr><td style="background:${C.greenSoft};border-radius:6px;padding:14px 16px;font-family:${FONT};font-size:14px;line-height:1.55;color:${C.text};">${html}</td></tr>
</table>`;

export function layout(brand: Brand, opts: { preheader: string; body: string; footerNote?: string }): string {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>EcoTrivia</title>
<style>
  @media (max-width: 620px) {
    .card { padding: 24px 18px !important; }
    .thumb { width: 56px !important; height: 56px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
      <tr><td align="center" style="padding:4px 0 20px;">
        <a href="${esc(brand.site)}"><img src="${esc(brand.site)}/logo.png" width="150" alt="EcoTrivia" style="display:block;width:150px;height:auto;border:0;"></a>
      </td></tr>
      <tr><td class="card" style="background:${C.card};border-radius:8px;padding:32px 32px 16px;border:1px solid ${C.line};">
        ${opts.body}
      </td></tr>
      <tr><td align="center" style="padding:20px 16px;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted};">
        ${opts.footerNote ? `${opts.footerNote}<br>` : ''}
        Questions? Just reply to this email.<br>
        <a href="${esc(brand.site)}" style="color:${C.green};text-decoration:none;">ecotrivia.in</a> · © ${year} EcoTrivia
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

export { FONT, SERIF };
