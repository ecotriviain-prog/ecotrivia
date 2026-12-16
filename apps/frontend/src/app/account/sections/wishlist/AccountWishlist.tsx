import { useNavigate } from 'react-router-dom';
import { Button, LoadError, ProductCardSkeleton, StatusMessage } from '@/components';
import { useWishlist } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { wishlistApi } from '@/services';
import { SectionHead } from '../../components/section-head';
import { WishItem } from './components/wish-item';
import { Grid } from './AccountWishlist.style';

/**
 * My Wishlist: the saved products as shop cards, newest first. Removing one (here or by its heart)
 * takes it off the page at once; sold-out ones stay so the shopper can come back for them.
 */
export function AccountWishlist() {
  const navigate = useNavigate();
  const { has, loaded } = useWishlist();
  const { data: products, loading, error, retry } = useAsync(wishlistApi.list, []);
  // Until the hearts have loaded, show everything the list returned.
  const shown = products?.filter((p) => !loaded || has(p.id));
  const count = shown?.length ?? 0;

  return (
    <>
      <SectionHead
        title="My Wishlist"
        sub={shown ? (count ? `${count} saved ${count === 1 ? 'product' : 'products'}` : 'Products you’ve saved for later') : 'Products you’ve saved for later'}
        action={count > 0 && <Button variant="outlined" endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>Continue shopping</Button>}
      />
      {loading && (
        <Grid role="status" aria-label="Loading your wishlist">
          {[0, 1, 2].map((i) => <li key={i}><ProductCardSkeleton /></li>)}
        </Grid>
      )}
      {error && <LoadError title="We couldn't load your wishlist" error={error} onRetry={retry} />}
      {shown && count === 0 && (
        <StatusMessage icon="heart" title="Your wishlist is empty" action={<Button onClick={() => navigate(PATHS.shop)}>Explore plants</Button>}>
          Tap the heart on any product to save it here for later.
        </StatusMessage>
      )}
      {count > 0 && (
        <Grid aria-label="Saved products">
          {shown!.map((p) => <WishItem key={p.id} product={p} />)}
        </Grid>
      )}
    </>
  );
}
