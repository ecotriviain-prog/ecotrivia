import { AdminStoreSettings, GIFT_NOTE_MAX, StoreSettings } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Badge, FormError, Heading, Loader, StatusMessage, Switch, Text } from '@/components';
import { invalidateStoreSettings } from '@/hooks/useStoreSettings';
import { adminSettingsApi } from '@/services';
import { Panel, PanelHead } from '../products/ProductEditPage.style';
import { PageHeader, Wrapper } from '../shared/AdminUi.style';
import { formatWhen } from '../orders/orderFormat';
import { Offer, OfferHead, Points } from './StoreSettingsPage.style';

/**
 * Promises the store makes to shoppers. Everything starts off: turn something on only
 * when the team will really do it for every order.
 */
export function StoreSettingsPage() {
  const [settings, setSettings] = useState<AdminStoreSettings>();
  const [loadError, setLoadError] = useState<string>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminSettingsApi.get().then(setSettings, (err: Error) => setLoadError(err.message));
  }, []);

  const save = async (change: Partial<StoreSettings>) => {
    if (!settings) return;
    setBusy(true);
    setError(undefined);
    try {
      setSettings(await adminSettingsApi.update({ giftNotes: settings.giftNotes, ...change }));
      invalidateStoreSettings();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Wrapper style={{ maxWidth: 820 }}>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Store settings</Heading>
          <Text tone="secondary">
            What the store offers shoppers. Everything starts off: turn something on only when the team will do it for
            every order, because shoppers see it as a promise.
          </Text>
        </div>
      </PageHeader>

      {loadError && <StatusMessage tone="error" title="Couldn't load settings">{loadError}</StatusMessage>}
      {!settings && !loadError && <Loader />}
      {error && <FormError role="alert">{error}</FormError>}

      {settings && (
        <>
          <Panel aria-labelledby="s-gift">
            <OfferHead>
              <PanelHead>
                <h2 id="s-gift">Gift notes</h2>
                <p>Shoppers can tick “This order is a gift” at checkout and write a message.</p>
              </PanelHead>
              <Offer>
                <Badge $tone={settings.giftNotes ? 'primary' : 'neutral'}>{settings.giftNotes ? 'On' : 'Off'}</Badge>
                <Switch
                  checked={settings.giftNotes}
                  onChange={(giftNotes) => save({ giftNotes })}
                  disabled={busy}
                  aria-label={settings.giftNotes ? 'Turn gift notes off' : 'Turn gift notes on'}
                />
              </Offer>
            </OfferHead>
            <Points>
              <li>The message (up to {GIFT_NOTE_MAX} characters) shows on the order, and gift orders are marked “Gift” in the orders list.</li>
              <li>Your team writes or prints it and packs it in the box. It is free for the shopper.</li>
              <li>Turning it off removes the option from checkout; messages already on orders stay.</li>
            </Points>
          </Panel>

          {settings.updatedBy && settings.updatedAt && (
            <Text variant="bodySm" tone="muted">Last changed {formatWhen(settings.updatedAt)} by {settings.updatedBy}</Text>
          )}
        </>
      )}
    </Wrapper>
  );
}
