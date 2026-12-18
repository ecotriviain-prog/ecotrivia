import { formatPhone } from '@ecotrivia/shared-utility';
import { useStoreSettings } from '@/hooks/useStoreSettings';

/** Used when no support email is set in Store settings. */
export const FALLBACK_EMAIL = 'ecotriviain@gmail.com';

/** "email us at … or call …", from the support details in Store settings. */
export function ContactLine() {
  const support = useStoreSettings()?.support;
  const email = support?.email ?? FALLBACK_EMAIL;
  return (
    <>
      email <a href={`mailto:${email}`}>{email}</a>
      {support?.phone && <> or call {formatPhone(support.phone)}</>}
      {support?.hours && <> ({support.hours})</>}
    </>
  );
}
