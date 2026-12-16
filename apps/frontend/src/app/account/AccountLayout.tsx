import { useUser } from '@clerk/react';
import type { AccountSummary } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Container, GardenCorners } from '@/components';
import { useAuth } from '@/context';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { accountApi } from '@/services';
import { AccountHeader } from './components/account-header';
import { AccountNav } from './components/account-nav';
import { HelpCard } from './components/help-card';
import { NatureStrip } from './components/nature-strip';
import { Aside, Body, Main, Page } from './AccountLayout.style';

/**
 * The account area (signed-in only): a green header card, the section menu on the left (tabs on
 * phones), the open section on the right, and the "Bring Nature Closer" band underneath.
 */
export function AccountLayout() {
  const { user, logout } = useAuth();
  const settings = useStoreSettings();
  const navigate = useNavigate();
  const { user: clerkUser } = useUser();
  const [summary, setSummary] = useState<AccountSummary>();

  useEffect(() => {
    if (!user) return;
    accountApi.summary().then(setSummary).catch(() => undefined);
  }, [user?.id]);

  const signOut = async () => {
    await logout();
    navigate(PATHS.home, { replace: true });
  };

  if (!user) return null;
  return (
    <>
      {/* Below the shop's full header. */}
      <GardenCorners top={170} />
      <Container>
        <Page>
          <AccountHeader user={user} photo={clerkUser?.hasImage ? clerkUser.imageUrl : undefined} summary={summary} />
          <Body>
            <Aside>
              <AccountNav onLogout={() => void signOut()} />
              <HelpCard support={settings?.support} />
            </Aside>
            <Main>
              <Outlet context={{ summary, setSummary } satisfies AccountOutlet} />
            </Main>
          </Body>
          <NatureStrip />
        </Page>
      </Container>
    </>
  );
}

/** What the account sections can read from the layout (Account Settings changes the newsletter choice). */
export interface AccountOutlet {
  summary?: AccountSummary;
  setSummary: (s: AccountSummary) => void;
}
