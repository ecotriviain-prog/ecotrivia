import { useEffect, useState } from 'react';
import { useNavigation } from 'react-router-dom';
import { Bar } from './NavProgress.style';

/** Wait this long before showing the bar, so quick page changes don't flicker. */
const DELAY_MS = 150;

/**
 * A thin bar across the top of the window while the next page's code is loading,
 * so a click never seems to do nothing. When the page arrives it fills and fades out.
 */
export function NavProgress() {
  const busy = useNavigation().state !== 'idle';
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!busy) {
      setActive(false);
      return;
    }
    const t = window.setTimeout(() => setActive(true), DELAY_MS);
    return () => window.clearTimeout(t);
  }, [busy]);

  return <Bar $active={active} aria-hidden />;
}
