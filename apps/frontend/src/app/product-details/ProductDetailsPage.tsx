import {
  COMMON_FIELDS, MAX_CART_ITEM_QUANTITY, PRODUCT_BADGE_LABEL, Product, ProductDetail, formatPrice, productMeta,
} from '@ecotrivia/shared-utility';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Badge, Button, Container, FormError, Heading, Icon, LoadError, PriceTag, ProductImage, QuantityInput, Rating, StatusMessage,
  ProductShelf, RecentlyViewed, GardenGround, WishlistHeart, RelatedGuides,
} from '@/components';
import { useCart } from '@/context';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useQuery } from '@/hooks/useQuery';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { couponsApi, productsApi } from '@/services';
import { HttpError } from '@/services/http';
import { breakpoints } from '@/theme';
import { HomeSections } from '@/components/page-sections';
import { AboutBox } from './components/about-box';
import { BoughtTogether } from './components/bought-together';
import { BulkQuote, CallbackBand } from './components/bulk-quote';
import { CareCard } from './components/care-card';
import { DeliveryCheck } from './components/delivery-check';
import { FaqBlock } from './components/faq-block';
import { Gallery } from './components/gallery';
import { OffersBox } from './components/offers-box';
import { ProductSkeleton } from './components/product-skeleton';
import { ReasonsBand } from './components/reasons-band';
import { ReviewsSection } from './components/reviews';
import { FactsStrip } from './components/facts-strip';
import { StoryBlock } from './components/story-block';
import { SizeGuideLink } from './components/size-guide';
import { SpecFold } from './components/spec-fold';
import { STICKY_BAR_SPACE, StickyBuyBar } from './components/sticky-buy-bar';
import { SupportBanner } from './components/support-banner';
import { VariantPicker } from './components/variant-picker';
import {
  Badges, Bands, Bundle, BuyRow, Crumbs, Gift, Grid, Info, Notice, PhotoNote, Points, RatingLink, PriceRow, Saving, Section, Sections, Stock, TitleRow, TitleTop,
  StockMeter, Tagline,
} from './ProductDetailsPage.style';
import { usePageMeta } from '@/hooks/usePageMeta';

/** The common "reasons to buy" list goes inside About rather than in its own section. */
const REASONS_TITLE = COMMON_FIELDS.find((f) => f.key === 'reasons')?.label;

/** "Only N left" (with a bar) from this many down. */
const LOW_STOCK = 10;

/** First option that can be bought, else the first one. */
const firstChoice = (p: ProductDetail) => (p.variants.find((v) => v.stock > 0) ?? p.variants[0])?.id ?? '';
/** ?variant=<id> opens that exact choice (shared links, back button). */
const VARIANT_PARAM = 'variant';
/** Anchor of the corporate call-back form ("talk to our corporate team"). */
const CALLBACK_ID = 'callback';

export function ProductDetailsPage() {
  const { slug = '' } = useParams();
  const { data: product, loading, error, retry } = useQuery(`product:${slug}`, () => productsApi.bySlug(slug));
  const { data: related } = useQuery(`related:${slug}`, () => productsApi.related(slug).catch(() => []));

  if (loading) return <ProductSkeleton />;
  // Only a real "no such product" says so; a dropped connection or server hiccup offers a retry.
  if (error && !(error instanceof HttpError && error.status === 404)) {
    return <Container><LoadError title="We couldn't load this product" error={error} onRetry={retry} /></Container>;
  }
  if (error || !product) return <NotFound />;
  return <ProductView key={product.id} product={product} related={related ?? []} />;
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <StatusMessage
      tone="error"
      title="Product not found"
      action={<Button variant="outlined" onClick={() => navigate(PATHS.shop)}>Back to shop</Button>}
    >
      We couldn't find that product. It may have been removed.
    </StatusMessage>
  );
}

function ProductView({ product, related }: { product: ProductDetail; related: Product[] }) {
  const { addItem, openCart } = useCart();
  const navigate = useNavigate();
  const settings = useStoreSettings();
  const { data: offers } = useQuery('coupon-offers', () => couponsApi.offers().catch(() => []));
  const [params, setParams] = useSearchParams();
  const linked = params.get(VARIANT_PARAM);
  const [variantId, setVariantId] = useState(() =>
    linked && product.variants.some((v) => v.id === linked) ? linked : firstChoice(product),
  );
  const [quantity, setQuantity] = useState(1);
  // Phones show the name and rating above the photos (you know what you're looking at before scrolling).
  const phone = useMediaQuery(`(max-width: ${breakpoints.sm}px)`);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();
  const buyRowRef = useRef<HTMLDivElement>(null);
  const [barShown, setBarShown] = useState(false);

  // The bottom bar slides in once the Add to cart button has scrolled up out of view.
  useEffect(() => {
    const el = buyRowRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarShown(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the page's last lines (footer) clear of the bar while it shows.
  useEffect(() => {
    document.body.style.paddingBottom = barShown ? `${STICKY_BAR_SPACE}px` : '';
    // The floating WhatsApp button reads this to sit above the bar.
    document.documentElement.style.setProperty('--sticky-bar-space', barShown ? `${STICKY_BAR_SPACE}px` : '0px');
    return () => {
      document.body.style.paddingBottom = '';
      document.documentElement.style.removeProperty('--sticky-bar-space');
    };
  }, [barShown]);

  usePageMeta(productMeta(product));

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const stock = variant?.stock ?? 0;
  const outOfStock = stock === 0;
  const max = Math.max(1, Math.min(stock, MAX_CART_ITEM_QUANTITY));
  const hasOptions = product.options.length > 0 && product.variants.length > 1;
  // The chosen value of the Size option (else the first option) highlights its row in the size guide.
  const sizeIndex = Math.max(0, product.options.findIndex((o) => /size/i.test(o.name)));
  const chosenSize = variant?.options[sizeIndex];
  const paragraphs = product.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const { facts, specs } = product.details;
  const isPlant = product.type === 'PLANT';
  // Every page but a plant's keeps About and its guides in the right column, under the buying area.
  const isSeed = product.type === 'SEED';
  const perPacket = specs.find((s) => s.key === 'seedsPerPacket')?.value;
  const reasons = product.details.sections.find((x) => x.title === REASONS_TITLE)?.items ?? [];
  const guides = product.details.sections.filter((x) => x.title !== REASONS_TITLE);
  // Corporate gifts: bands and a quote request instead of the cart.
  const bulk = product.bulkPricing;

  const choose = (id: string) => {
    setVariantId(id);
    setNotice(undefined);
    setParams((p) => { p.set(VARIANT_PARAM, id); return p; }, { replace: true, preventScrollReset: true });
    const next = product.variants.find((v) => v.id === id);
    if (next) setQuantity((q) => Math.max(1, Math.min(q, next.stock, MAX_CART_ITEM_QUANTITY)));
  };

  /** Adds the chosen quantity; "Buy it now" then goes straight to checkout. */
  const handleAdd = async (thenCheckout = false) => {
    if (!variant) return;
    setAdding(true);
    setNotice(undefined);
    // Add to cart: the drawer opens at once with the line in it (a refusal shows there).
    // Buy it now waits, so checkout never opens on a cart the server turned down.
    if (!thenCheckout) openCart();
    const photo = product.photos[variant.photoIndex ?? 0] ?? product.photos[0];
    try {
      await addItem(variant.id, quantity, {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variantName: hasOptions ? variant.name : undefined,
        unitPrice: variant.price,
        compareAtPrice: variant.compareAtPrice,
        stock: variant.stock,
        imageUrl: photo?.variants[0]?.url,
      });
      if (thenCheckout) navigate(PATHS.checkout);
    } catch (e) {
      if (thenCheckout) setNotice({ ok: false, text: (e as Error).message });
    } finally {
      setAdding(false);
    }
  };

  const guarantee = settings?.guaranteeDays && product.type === 'PLANT' ? settings.guaranteeDays : undefined;
  const returnsDays = settings?.returnsDays;

  const titleBlock = (
    <TitleRow>
      <div>
        <Heading level={1} variant="displaySm">{product.name}</Heading>
        {product.tagline && <Tagline>{product.tagline}</Tagline>}
        {product.rating && (
          <RatingLink href="#reviews">
            <Rating value={product.rating.average} count={product.rating.count} />
          </RatingLink>
        )}
      </div>
      <WishlistHeart product={product} look="page" />
    </TitleRow>
  );

  return (
    <>
      <Container>
        <Crumbs aria-label="Breadcrumb">
          <ol>
            <li><Link to={PATHS.home}>Home</Link></li>
            {product.breadcrumbs.map((c) => (
              <li key={c.slug}><Link to={PATHS.category(c.slug)}>{c.name}</Link></li>
            ))}
            <li aria-current="page">{product.name}</li>
          </ol>
        </Crumbs>

        {phone && <TitleTop>{titleBlock}</TitleTop>}

        <Grid>
          <Gallery photos={product.photos} name={product.name} jumpTo={variant?.photoIndex} jumpKey={variant?.id} />

          <Info>
            {!phone && titleBlock}
            {product.details.note && <PhotoNote><Icon name="info" size={18} /> {product.details.note}</PhotoNote>}
            {product.badge && (
              <Badges>
                <Badge $tone="primary">{PRODUCT_BADGE_LABEL[product.badge]}</Badge>
              </Badges>
            )}

            {product.bundleItems.length > 0 && (
              <Bundle aria-labelledby="bundle-title">
                <h2 id="bundle-title">What's included</h2>
                <ul>
                  {product.bundleItems.map((b, i) => {
                    const body = (
                      <>
                        <ProductImage photo={b.product?.photos[0]} sizes="56px" alt="" />
                        <span>
                          <strong>{b.quantity} × {b.name}</strong>
                          {b.variantName && <small>{b.variantName}</small>}
                        </span>
                      </>
                    );
                    return <li key={i}>{b.product ? <Link to={PATHS.product(b.product.slug)}>{body}</Link> : <div>{body}</div>}</li>;
                  })}
                </ul>
              </Bundle>
            )}

            {!isPlant && <FactsStrip facts={facts} />}

            {hasOptions ? (
              <VariantPicker
                options={product.options}
                variants={product.variants}
                value={variant?.id ?? ''}
                onChange={choose}
                aside={product.sizeGuide ? { [sizeIndex]: <SizeGuideLink guide={product.sizeGuide} current={chosenSize} /> } : undefined}
              />
            ) : (
              product.sizeGuide && <SizeGuideLink guide={product.sizeGuide} current={chosenSize} />
            )}

            {bulk ? (
              <BulkQuote productId={product.id} variant={variant} pricing={bulk} callbackId={CALLBACK_ID} />
            ) : (
              <>
                {variant && (
                  <PriceRow>
                    <PriceTag price={variant.price} compareAtPrice={variant.compareAtPrice} size="lg" />
                    <small>Inclusive of all taxes</small>
                  </PriceRow>
                )}
                {variant && product.bundleWorth !== undefined && product.bundleWorth > variant.price && (
                  <Saving>
                    Worth {formatPrice(product.bundleWorth)} bought separately · <strong>you save {formatPrice(product.bundleWorth - variant.price)}</strong>
                  </Saving>
                )}

                {outOfStock ? (
                  <Stock $tone="out" aria-live="polite">
                    <Icon name="alert" size={18} /> {hasOptions ? 'This choice is out of stock' : 'Out of stock'}
                  </Stock>
                ) : stock <= LOW_STOCK ? (
                  <StockMeter aria-live="polite">
                    <span>Only <strong>{stock}</strong> left in stock</span>
                    <i aria-hidden><b style={{ width: `${(stock / LOW_STOCK) * 100}%` }} /></i>
                  </StockMeter>
                ) : (
                  <Stock $tone="ok" aria-live="polite"><Icon name="check" size={18} /> In stock</Stock>
                )}

                {settings?.giftNotes && (
                  <Gift><Icon name="gift" size={18} /> Sending it as a gift? Add a free hand-written note at checkout.</Gift>
                )}

                <BuyRow ref={buyRowRef}>
                  <QuantityInput value={quantity} onChange={setQuantity} max={max} disabled={outOfStock} />
                  <Button size="lg" startIcon="cart" onClick={() => handleAdd()} disabled={outOfStock || adding}>
                    {adding ? 'Adding…' : 'Add to cart'}
                  </Button>
                  <Button size="lg" variant="outlined" onClick={() => handleAdd(true)} disabled={outOfStock || adding}>
                    Buy it now
                  </Button>
                </BuyRow>

                {notice &&
                  (notice.ok ? (
                    <Notice role="status"><Icon name="check" size={18} /> {notice.text} <Link to={PATHS.cart}>View cart</Link></Notice>
                  ) : (
                    <FormError role="alert"><Icon name="alert" size={18} /> {notice.text}</FormError>
                  ))}

                {settings && <OffersBox offers={offers ?? []} freeOver={settings.delivery.freeOver} />}
              </>
            )}

            {/* Promises from store settings: each shown only while the admin has it on. */}
            {!bulk && (!!guarantee || !!returnsDays) && (
              <Bands aria-label="Our promises">
                {guarantee && (
                  <li data-strong><Icon name="shield" size={20} /> Arrived damaged? Tell us within {guarantee} days of delivery for a free replacement</li>
                )}
                {returnsDays && <li><Icon name="returns" size={20} /> Returns accepted within {returnsDays} days of delivery</li>}
              </Bands>
            )}

            {settings?.estimate && <DeliveryCheck plan={settings.estimate} />}
            {isPlant && <CareCard facts={facts} />}
            {!isPlant && (
              <AboutBox paragraphs={paragraphs} reasons={reasons} guides={guides} note={isSeed && perPacket ? `Seeds per packet: ${perPacket}` : undefined} />
            )}
            <SpecFold specs={specs} />
          </Info>
        </Grid>

        {!bulk && <BoughtTogether product={product} variant={variant} companions={product.companions ?? []} />}

        {isPlant && (paragraphs.length > 0 || guides.length > 0) && (
          <Sections aria-label="Product information">
            {paragraphs.length > 0 && (
              <Section open>
                <summary><h2>About this product</h2><Icon name="chevronDown" size={20} /></summary>
                {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              </Section>
            )}

            {guides.map((g) => (
              <Section key={g.title}>
                <summary><h2>{g.title}</h2><Icon name="chevronDown" size={20} /></summary>
                <Points>{g.items.map((item, i) => <li key={i}><Icon name="check" size={18} />{item}</li>)}</Points>
              </Section>
            ))}
          </Sections>
        )}
      </Container>

      {isPlant && <ReasonsBand reasons={reasons} noun="plant" photo={product.photos[1] ?? product.photos[0]} />}

      {bulk && <CallbackBand id={CALLBACK_ID} productId={product.id} variant={variant} pricing={bulk} />}

      {/* What the admin built for every product page of this type, or of every corporate gift (Page sections). */}
      <HomeSections page={bulk ? 'CORPORATE' : product.type} />

      <Container>
        <ProductShelf title="You may also like" products={related} />
        <ReviewsSection product={product} />
        <FaqBlock faqs={product.faqs} photo={product.photos[2] ?? product.photos[0]} />
        <RelatedGuides product={product.slug} />
        <RecentlyViewed slug={product.slug} />
        <StoryBlock name={product.name} blocks={product.story ?? []} />

        {settings?.support && (
          <SupportBanner
            support={settings.support}
            title={bulk ? 'Questions about bulk orders?' : isPlant || product.type === 'SEED' ? 'Stuck with plant care?' : 'Questions about this product?'}
          />
        )}
      </Container>

      <GardenGround>Grow something<br />good today</GardenGround>

      {!bulk && <StickyBuyBar
        product={product}
        variant={variant}
        shown={barShown}
        onChoose={choose}
        onAdd={() => handleAdd()}
        adding={adding}
        outOfStock={outOfStock}
      />}
    </>
  );
}
