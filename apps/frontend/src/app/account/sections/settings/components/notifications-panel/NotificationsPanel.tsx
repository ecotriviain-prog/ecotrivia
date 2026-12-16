import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FormError, Icon, Switch } from '@/components';
import { accountApi } from '@/services';
import type { AccountOutlet } from '../../../../AccountLayout';
import { SettingsCard } from '../settings-card';
import { Row, Rows } from './NotificationsPanel.style';

/**
 * Emails: order updates always go out (they're part of the order); offers and plant tips are the
 * shop's newsletter, switched on or off here for the account's email.
 */
export function NotificationsPanel() {
  const { summary, setSummary } = useOutletContext<AccountOutlet>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const setNews = async (on: boolean) => {
    setBusy(true);
    setError(undefined);
    try {
      setSummary(await accountApi.setNewsletter(on));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsCard title="Email Notifications" sub="Choose what we email you">
      <Rows>
        <Row>
          <Icon name="package" size={20} />
          <span><strong>Order updates</strong>Confirmation, shipping and delivery emails. Always on, so you never miss an order.</span>
          <Switch checked disabled onChange={() => undefined} aria-label="Order updates by email (always on)" />
        </Row>
        <Row>
          <Icon name="gift" size={20} />
          <span><strong>Offers and plant tips</strong>Sales, new arrivals and seasonal care tips. Unsubscribe any time.</span>
          <Switch checked={!!summary?.newsletter} disabled={!summary || busy} onChange={(on) => void setNews(on)} aria-label="Offers and plant tips by email" />
        </Row>
      </Rows>
      {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
    </SettingsCard>
  );
}
