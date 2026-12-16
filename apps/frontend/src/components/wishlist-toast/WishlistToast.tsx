import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '@/context';
import { PATHS } from '@/router/paths';
import { Icon } from '../icon';
import { Close, Toast } from './WishlistToast.style';

/** "Saved to your wishlist · View" at the bottom of the screen for a few seconds after a heart is tapped. */
export function WishlistToast() {
  const { toast, hideToast } = useWishlist();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hideToast, toast.kind === 'error' ? 6000 : 3500);
    return () => clearTimeout(t);
  }, [toast, hideToast]);

  return (
    <div aria-live="polite" role="status">
      {toast && (
        <Toast key={toast.key} $kind={toast.kind}>
          <Icon name={toast.kind === 'error' ? 'alert' : 'heart'} size={18} filled={toast.kind === 'saved'} />
          <span>{toast.text}</span>
          {toast.kind === 'saved' && <Link to={PATHS.accountWishlist} onClick={hideToast}>View</Link>}
          <Close type="button" aria-label="Close" onClick={hideToast}>
            <Icon name="close" size={16} />
          </Close>
        </Toast>
      )}
    </div>
  );
}
