import {
  COMMON_FIELDS, MAX_CART_ITEM_QUANTITY, PRODUCT_BADGE_LABEL, Product, ProductDetail, formatPrice,
} from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Badge, Button, Container, FormError, Heading, Icon, Loader, PriceTag, ProductCard, ProductGrid, ProductImage, QuantityInput, SectionHeading,
  StatusMessage,
} from '@/components';
import { useCart } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Gallery } from './components/gallery';
import { SizeGuideLink } from './components/size-guide';
import { VariantPicker } from './components/variant-picker';
import {
  Badges, Bundle, BuyRow, Saving, Crumbs, Divider, Facts, Faq, Grid, Info, Notice, Perks, Points, Related, Section, Sections, Specs, Stock, Tagline,
} from './ProductDetailsPage.style';

/** The common "reasons to buy" list goes inside About rather than in its own section. */
const REASONS_TITLE = COMMON_FIELDS.find((f) => f.key === 'reasons')?.label;

const RELATED_SHOWN = 4;

/** First option that can be bought, else the first one. */
const firstChoice = (p: ProductDetail) => (p.variants.find((v) => v.stock > 0) ?? p.variants[0])?.id ?? '';
/** ?variant=<id> opens that exact choice (shared links, back button). */
const VARIANT_PARAM = 'variant';

export function ProductDetailsPage() {
  const { slug = '' } = useParams();
  const { data: product, loading, error } = useAsync(() => productsApi.bySlug(slug), [slug]);
  const { data: related } = useAsync(() => productsApi.related(slug).catch(() => []), [slug]);

  if (loading) return <Loader />;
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
  const { addItem } = useCart();
  const settings = useStoreSettings();
  const [params, setParams] = useSearchParams();
  const linked = params.get(VARIANT_PARAM);
  const [variantId, setVariantId] = useState(() =>
    linked && product.variants.some((v) => v.id === linked) ? linked : firstChoice(product),
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();

  useEffect(() => {
    document.title = `${product.name} | EcoTrivia`;
    return () => { document.title = 'EcoTrivia'; };
  }, [product.name]);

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
  const reasons = product.details.sections.find((x) => x.title === REASONS_TITLE)?.items ?? [];
  const guides = product.details.sections.filter((x) => x.title !== REASONS_TITLE);

  const choose = (id: string) => {
    setVariantId(id);
    setNotice(undefined);
    setParams((p) => { p.set(VARIANT_PARAM, id); return p; }, { replace: true, preventScrollReset: true });
    const next = product.variants.find((v) => v.id === id);
    if (next) setQuantity((q) => Math.max(1, Math.min(q, next.stock, MAX_CART_ITEM_QUANTITY)));
  };

  const handleAdd = async () => {
    if (!variant) return;
    setAdding(true);
    try {
      await addItem(variant.id, quantity);
      setNotice({ ok: true, text: `Added ${quantity} to your cart.` });
    } catch (e) {
      setNotice({ ok: false, text: (e as Error).message });
    } finally {
      setAdding(false);
    }
  };

  return (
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

      <Grid>
        <Gallery photos={product.photos} name={product.name} jumpTo={variant?.photoIndex} jumpKey={variant?.id} />

        <Info>
          <div>
            <Heading level={1} variant="displaySm">{product.name}</Heading>
            {product.tagline && <Tagline>{product.tagline}</Tagline>}
          </div>
          {(product.badge || (variant?.compareAtPrice ?? 0) > (variant?.price ?? 0)) && (
            <Badges>
              {product.badge && <Badge $tone="primary">{PRODUCT_BADGE_LABEL[product.badge]}</Badge>}
              {variant?.compareAtPrice && variant.compareAtPrice > variant.price && <Badge $tone="tertiary">Sale</Badge>}
            </Badges>
          )}
          {variant && <PriceTag price={variant.price} compareAtPrice={variant.compareAtPrice} size="lg" />}
          {variant && product.bundleWorth !== undefined && product.bundleWorth > variant.price && (
            <Saving>
              Worth {formatPrice(product.bundleWorth)} bought separately · <strong>you save {formatPrice(product.bundleWorth - variant.price)}</strong>
            </Saving>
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

          {facts.length > 0 && (
            <Facts aria-label="Quick facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </Facts>
          )}

          <Divider />

          {product.sizeGuide && <SizeGuideLink guide={product.sizeGuide} current={chosenSize} />}

          {hasOptions && (
            <VariantPicker options={product.options} variants={product.variants} value={variant?.id ?? ''} onChange={choose} />
          )}

          <Stock $tone={outOfStock ? 'out' : stock <= 5 ? 'low' : 'ok'} aria-live="polite">
            <Icon name={outOfStock ? 'alert' : 'check'} size={18} />
            {outOfStock ? (hasOptions ? 'This choice is out of stock' : 'Out of stock') : stock <= 5 ? `Only ${stock} left` : 'In stock'}
          </Stock>

          <BuyRow>
            <QuantityInput value={quantity} onChange={setQuantity} max={max} disabled={outOfStock} />
            <Button size="lg" startIcon="cart" onClick={handleAdd} disabled={outOfStock || adding}>
              {adding ? 'Adding…' : 'Add to cart'}
            </Button>
          </BuyRow>

          {notice &&
            (notice.ok ? (
              <Notice role="status"><Icon name="check" size={18} /> {notice.text} <Link to={PATHS.cart}>View cart</Link></Notice>
            ) : (
              <FormError role="alert"><Icon name="alert" size={18} /> {notice.text}</FormError>
            ))}

          {/* Promises from store settings: each shown only while the admin has it on. */}
          {settings && (settings.delivery.freeOver !== undefined || settings.returnsDays || (settings.guaranteeDays && product.type === 'PLANT')) && (
            <Perks aria-label="Delivery and returns">
              {settings.delivery.freeOver !== undefined && <li><Icon name="truck" /> Free delivery on orders over {formatPrice(settings.delivery.freeOver)}</li>}
              {!!settings.returnsDays && <li><Icon name="returns" /> Returns accepted within {settings.returnsDays} days of delivery</li>}
              {!!settings.guaranteeDays && product.type === 'PLANT' && (
                <li><Icon name="shield" /> Arrived damaged? Tell us within {settings.guaranteeDays} days of delivery for a free replacement</li>
              )}
            </Perks>
          )}
        </Info>
      </Grid>

      {(paragraphs.length > 0 || reasons.length > 0 || guides.length > 0 || specs.length > 0 || product.faqs.length > 0) && (
        <Sections aria-label="Product information">
          {(paragraphs.length > 0 || reasons.length > 0) && (
            <Section open>
              <summary><h2>About this product</h2><Icon name="chevronDown" size={20} /></summary>
              {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              {reasons.length > 0 && (
                <>
                  <h3>{REASONS_TITLE}</h3>
                  <Points>{reasons.map((r, i) => <li key={i}><Icon name="check" size={18} />{r}</li>)}</Points>
                </>
              )}
            </Section>
          )}

          {guides.map((g) => (
            <Section key={g.title}>
              <summary><h2>{g.title}</h2><Icon name="chevronDown" size={20} /></summary>
              <Points>{g.items.map((item, i) => <li key={i}><Icon name="check" size={18} />{item}</li>)}</Points>
            </Section>
          ))}

          {specs.length > 0 && (
            <Section>
              <summary><h2>Specifications</h2><Icon name="chevronDown" size={20} /></summary>
              <Specs>
                <tbody>
                  {specs.map((row) => (
                    <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td></tr>
                  ))}
                </tbody>
              </Specs>
            </Section>
          )}

          {product.faqs.length > 0 && (
            <Section>
              <summary><h2>Questions and answers</h2><Icon name="chevronDown" size={20} /></summary>
              <Faq>
                {product.faqs.map((f, i) => (
                  <div key={i}>
                    <dt>{f.question}</dt>
                    <dd>{f.answer}</dd>
                  </div>
                ))}
              </Faq>
            </Section>
          )}
        </Sections>
      )}

      {related.length > 0 && (
        <Related aria-labelledby="related-title">
          <SectionHeading eyebrow={product.categoryName} title="You may also like" titleId="related-title" />
          <ProductGrid>
            {related.slice(0, RELATED_SHOWN).map((p) => <ProductCard key={p.id} product={p} />)}
          </ProductGrid>
        </Related>
      )}
    </Container>
  );
}
