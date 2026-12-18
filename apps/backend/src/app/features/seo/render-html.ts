/**
 * Turns the storefront's built index.html into one page's HTML: its own title, description and
 * robots rule in <head>, and a plain-HTML copy of the page's content before the app's #root.
 *
 * Search engines and link previews read that copy without running JavaScript. Shoppers see it until
 * the app has drawn the page, which then removes it (see dropPrerender in the storefront).
 */

export interface PageSnapshot {
  /** HTTP status: 404 for a page or product that doesn't exist, 301 for a moved address. */
  status: number;
  /** Where a 301 sends the browser (a site path). */
  location?: string;
  title: string;
  description?: string;
  /** e.g. "noindex, nofollow" for the cart, checkout and account pages. */
  robots?: string;
  /** The page's main content as HTML (already escaped); absent = no copy (private pages). */
  main?: string;
  /** The page's canonical address, a site path (see PageMeta.canonical). */
  canonical?: string;
  /**
   * The page's main image(s), fetched before the app asks for them (Core Web Vitals' LCP). Must use
   * the same srcset and sizes as the app's <img>, or the browser downloads a second copy.
   */
  preload?: ImagePreload[];
  /** Data the app would fetch first, by its cache key (see the app's seedInitialData). */
  data?: Record<string, unknown>;
  /** How the page looks when shared (WhatsApp, Facebook, Instagram, X); see shareTags. */
  share?: ShareInfo;
  /** schema.org data, each already serialised with jsonLdText (see structured-data.ts). */
  jsonLd?: string[];
}

/** A responsive image to start downloading at once: <link rel="preload" as="image">. */
export interface ImagePreload {
  srcset: string;
  sizes: string;
  /** Only on screens matching this (the hero's phone and desktop pictures). */
  media?: string;
}

/** A stored photo's sizes as an srcset, exactly as the app writes it (ProductImage, HeroCarousel). */
export const srcSetOf = (variants: { url: string; width: number }[]) => variants.map((v) => `${v.url} ${v.width}w`).join(', ');

/** A shared link's preview beyond title and description. */
export interface ShareInfo {
  type: 'website' | 'product' | 'article';
  /** Absent = the site's share card (/og-image.jpg). */
  image?: { url: string; width: number; height: number; alt: string };
  /** Products: price in rupees and whether it can be bought now. */
  price?: { amount: number; inStock: boolean };
  /** Articles (guides): ISO dates and the section it is filed under. */
  article?: { published: string; modified: string; section?: string };
}

/** The site's share card: 1200 × 630, for pages without a photo of their own. */
export const DEFAULT_SHARE_IMAGE = { path: '/og-image.jpg', width: 1200, height: 630, alt: 'EcoTrivia: plants, pots, seeds & garden supplies' };

/** What surrounds every page's copy: header links and footer links. */
export interface SiteChrome {
  /** The site's address, e.g. https://ecotrivia.in, for absolute links in <head>. */
  origin: string;
  nav: { label: string; href: string }[];
  /** Data every page's header and footer use (categories, menu …), by the app's cache key. */
  data: Record<string, unknown>;
}

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escapes text for HTML content and attribute values. */
export const esc = (text: string | number | undefined | null): string =>
  String(text ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

/** Text with blank lines between paragraphs → <p> elements. */
export const paragraphs = (text: string): string =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');

/** Only site-relative links and web links are kept from admin-entered menus. */
const safeHref = (href: string): string | undefined => (/^(\/(?!\/)|https?:\/\/)/.test(href) ? href : undefined);

const FOOTER_LINKS = [
  { label: 'All products', href: '/shop' },
  { label: 'Garden services', href: '/garden-services' },
  { label: 'Privacy policy', href: '/privacy-policy' },
  { label: 'Terms of service', href: '/terms' },
  { label: 'Photo credits', href: '/photo-credits' },
];

const links = (list: { label: string; href: string }[]) =>
  list.flatMap((l) => {
    const href = safeHref(l.href);
    return href ? [`<a href="${esc(href)}">${esc(l.label)}</a>`] : [];
  }).join('');

/**
 * Plain, readable styles for the copy (the brand's colours), scoped to #prerender so they can't touch
 * the app. Kept small: it is only on screen until the app's script has loaded. Margins, links and
 * images are set here explicitly: the app's global reset arrives while the copy is still showing.
 *
 * The copy is a layer over the page (position: fixed), not part of it: the app builds underneath and
 * nothing moves when the copy goes, so it adds no layout shift (Core Web Vitals' CLS). System fonts,
 * so no web font arriving re-flows it either.
 */
const STYLE = `<style>
body:has(#prerender){margin:0;overflow:hidden}
#prerender{position:fixed;inset:0;overflow-y:auto;z-index:2147483000;font-size:16px;line-height:1.5;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1f2a22;background:#fbfaf6}
#prerender *{box-sizing:border-box}
#prerender p{margin:0 0 12px}
#prerender ul{margin:0 0 12px;padding-left:22px}
#prerender h3{font-family:Georgia,'Times New Roman',serif;font-size:17px;font-weight:600;margin:18px 0 6px}
#prerender img{display:block;max-width:100%}
#prerender a{color:#234B35;text-decoration:underline}
#prerender .pr-top{background:#234B35;padding:12px 20px}
#prerender .pr-top a{color:#fff;text-decoration:none;font-size:14px}
#prerender .pr-top .pr-brand{font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:600}
#prerender .pr-top nav{display:flex;gap:18px;overflow-x:auto;white-space:nowrap;padding-top:6px;scrollbar-width:none}
#prerender .pr-main{max-width:1100px;margin:0 auto;padding:24px 20px 40px;line-height:1.6}
#prerender h1{font-family:Georgia,'Times New Roman',serif;font-weight:600;font-size:32px;line-height:1.2;margin:8px 0 12px}
#prerender h2{font-family:Georgia,'Times New Roman',serif;font-weight:600;font-size:22px;margin:28px 0 8px}
#prerender .pr-crumbs{font-size:13px;color:#5b665e}
#prerender .pr-crumbs a{margin-right:6px}
#prerender .pr-product{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
#prerender .pr-product img{width:100%;max-width:420px;height:auto;border-radius:12px;background:#eef0ea}
#prerender .pr-product>div{flex:1 1 320px}
#prerender .pr-price{font-size:22px;font-weight:700}
#prerender .pr-price s{color:#7a847c;font-weight:400;font-size:16px;margin-left:8px}
#prerender .pr-grid{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:16px}
#prerender .pr-grid img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:10px;background:#eef0ea}
#prerender .pr-grid a{text-decoration:none;display:block}
#prerender .pr-grid span{display:block;font-size:14px;color:#1f2a22}
#prerender .pr-grid b{font-size:14px}
#prerender .pr-chips a{display:inline-block;margin:0 8px 8px 0;padding:6px 12px;border:1px solid #c9d3c9;border-radius:999px;text-decoration:none;font-size:14px}
#prerender table{border-collapse:collapse;font-size:14px}
#prerender td,#prerender th{border-bottom:1px solid #e2e6df;padding:6px 16px 6px 0;text-align:left;vertical-align:top}
#prerender .pr-foot{border-top:1px solid #e2e6df;padding:20px;display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:center;font-size:13px}
#prerender .pr-cover{position:fixed;inset:0;z-index:1;overflow:hidden;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,#ffffff 0,#fbfaf6 45%,#eef2ea 100%);animation:pr-out .4s ease 8s forwards}
#prerender .pr-cover .pr-logo{width:clamp(180px,42vw,320px);height:auto;animation:pr-in .6s cubic-bezier(.2,.8,.2,1) both,pr-breathe 2.4s ease-in-out .6s infinite}
#prerender .pr-photo img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 40%;opacity:0;transition:opacity .6s ease}
#prerender .pr-photo.on img{opacity:1;animation:pr-zoom 6s ease-out both}
#prerender .pr-cover i{position:absolute;left:50%;bottom:9%;margin-left:calc(clamp(120px,24vw,180px) / -2);display:block;width:clamp(120px,24vw,180px);height:4px;border-radius:4px;background:rgba(255,255,255,.75);box-shadow:0 1px 6px rgba(0,0,0,.12);overflow:hidden;animation:pr-in .6s ease .2s both}
#prerender .pr-cover i::after{content:'';position:absolute;inset:0;width:40%;border-radius:4px;background:#234B35;animation:pr-bar 1.1s ease-in-out infinite}
#prerender.pr-leaving{opacity:0;transition:opacity .45s ease}
#prerender.pr-leaving .pr-logo{transform:scale(.6);transition:transform .45s ease;animation:none}
#prerender.pr-leaving .pr-photo img{transform:scale(1.04);transition:transform .45s ease}
@keyframes pr-in{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
@keyframes pr-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes pr-zoom{from{transform:scale(1.08)}to{transform:scale(1)}}
@keyframes pr-bar{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}
@keyframes pr-out{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){#prerender .pr-logo,#prerender .pr-cover i,#prerender .pr-photo.on img{animation:none}#prerender .pr-cover i::after{animation:none;width:100%}#prerender.pr-leaving,#prerender.pr-leaving *{transition:none}}
</style>`;

/**
 * What shoppers see while the app loads: a full-screen cover with the logo growing in and gently
 * breathing, then the store photo (public/brand/loading-*.webp) fading in over it with a slow zoom, over the copy (which stays in the page for search engines). When the app is on screen the
 * logo shrinks as the whole layer fades out (useDropPrerender), then the layer is removed. If the
 * app never starts (script blocked or failed), it fades after 8 s and leaves the copy readable.
 */
const COVER =
  '<div class="pr-cover" aria-hidden="true">' +
  '<img class="pr-logo" src="/brand/logo-400.webp" srcset="/brand/logo-200.webp 200w, /brand/logo-400.webp 400w" sizes="clamp(180px, 42vw, 320px)" alt="" width="320" height="148">' +
  // The store photo (tall crop on portrait phones) fades in over the logo once it has arrived.
  '<picture class="pr-photo">' +
  '<source media="(max-aspect-ratio: 4/5)" srcset="/brand/loading-phone.webp">' +
  '<img src="/brand/loading-desktop-1000.webp" srcset="/brand/loading-desktop-1000.webp 1000w, /brand/loading-desktop-1280.webp 1280w, /brand/loading-desktop-1672.webp 1672w" sizes="100vw" alt="" width="1672" height="941" onload="this.parentNode.classList.add(\'on\')">' +
  '</picture>' +
  '<i></i></div>';

/** The whole copy: header links, the page's content, footer links. */
export function prerenderBlock(main: string, chrome: SiteChrome): string {
  return (
    `<div id="prerender">${STYLE}${COVER}` +
    `<header class="pr-top"><a class="pr-brand" href="/">EcoTrivia</a><nav aria-label="Main">${links(chrome.nav)}</nav></header>` +
    `<main class="pr-main">${main}</main>` +
    `<footer class="pr-foot">${links(FOOTER_LINKS)}<span>© Chlorophyll Agritech Pvt Ltd</span></footer>` +
    `</div>`
  );
}

const TITLE = /<title>[\s\S]*?<\/title>/i;
const DESCRIPTION = /<meta\s+name=["']description["'][^>]*>\s*/i;
const ROOT = /<div id="root"><\/div>/;

/** True when the template has the parts fillTemplate replaces (a changed index.html is caught early). */
export const isUsableTemplate = (template: string): boolean =>
  TITLE.test(template) && ROOT.test(template) && /<\/head>/i.test(template);

/** index.html with this page's head tags and content copy. */
export function fillTemplate(template: string, page: PageSnapshot, chrome: SiteChrome): string {
  const head = [
    page.description ? `<meta name="description" content="${esc(page.description)}" />` : '',
    page.robots ? `<meta name="robots" content="${esc(page.robots)}" />` : '',
    // A page kept out of results names no canonical address (the two would contradict).
    page.canonical && !page.robots?.includes('noindex') ? `<link rel="canonical" href="${esc(chrome.origin + page.canonical)}" />` : '',
    ...(page.preload ?? []).map(
      (p) => `<link rel="preload" as="image" imagesrcset="${esc(p.srcset)}" imagesizes="${esc(p.sizes)}"${p.media ? ` media="${esc(p.media)}"` : ''} fetchpriority="high" />`,
    ),
    // data-page-ld: the app removes these once the shopper moves to another page (see MainLayout).
    ...(page.jsonLd ?? []).map((json) => `<script type="application/ld+json" data-page-ld>${json}</script>`),
  ].filter(Boolean);
  if (page.status === 200 && !page.robots?.includes('noindex')) head.push(...shareTags(page, chrome.origin));
  const copy = page.main ? prerenderBlock(page.main, chrome) : '';
  return template
    .replace(DESCRIPTION, '')
    .replace(TITLE, () => `<title>${esc(page.title)}</title>${head.length ? `\n    ${head.join('\n    ')}` : ''}`)
    .replace(ROOT, () => `${copy}${initialData({ ...chrome.data, ...page.data })}<div id="root"></div>`);
}

/**
 * Open Graph and X (Twitter) tags: the preview a shared link gets. Social sites read only this HTML
 * (they never run the app), so these exist only here. https://ogp.me
 */
export function shareTags(page: PageSnapshot, origin: string): string[] {
  const share = page.share ?? { type: 'website' as const };
  const image = share.image ?? { ...DEFAULT_SHARE_IMAGE, url: origin + DEFAULT_SHARE_IMAGE.path };
  // The tab title's " | EcoTrivia" is said by og:site_name already.
  const title = page.title.replace(/ \| EcoTrivia$/, '');
  const meta = (attr: 'property' | 'name', key: string, value: string | number) => `<meta ${attr}="${key}" content="${esc(value)}" />`;
  return [
    meta('property', 'og:site_name', 'EcoTrivia'),
    meta('property', 'og:locale', 'en_IN'),
    meta('property', 'og:type', share.type),
    meta('property', 'og:title', title),
    ...(page.description ? [meta('property', 'og:description', page.description)] : []),
    ...(page.canonical ? [meta('property', 'og:url', origin + page.canonical)] : []),
    meta('property', 'og:image', image.url),
    meta('property', 'og:image:width', image.width),
    meta('property', 'og:image:height', image.height),
    meta('property', 'og:image:alt', image.alt),
    ...(share.price
      ? [
          meta('property', 'product:price:amount', share.price.amount.toFixed(2)),
          meta('property', 'product:price:currency', 'INR'),
          meta('property', 'product:availability', share.price.inStock ? 'in stock' : 'out of stock'),
        ]
      : []),
    ...(share.article
      ? [
          meta('property', 'article:published_time', share.article.published),
          meta('property', 'article:modified_time', share.article.modified),
          ...(share.article.section ? [meta('property', 'article:section', share.article.section)] : []),
        ]
      : []),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    ...(page.description ? [meta('name', 'twitter:description', page.description)] : []),
    meta('name', 'twitter:image', image.url),
    meta('name', 'twitter:image:alt', image.alt),
  ];
}

/**
 * The data the app would ask the API for first, in the page itself: it starts drawing at once instead
 * of waiting for those requests (faster, and nothing jumps when they arrive). "<" is escaped so no
 * text can close the script.
 */
export function initialData(data: Record<string, unknown>): string {
  if (!Object.keys(data).length) return '';
  return `<script id="initial-data" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
