import { useSearchParams } from 'react-router-dom';
import { SectionHead } from '../../components/section-head';
import { NotificationsPanel } from './components/notifications-panel';
import { PasswordPanel } from './components/password-panel';
import { ProfilePanel } from './components/profile-panel';
import { SETTINGS_TABS, SettingsTabs, type SettingsTab } from './components/settings-tabs';
import { Panel } from './AccountSettings.style';

/** Account Settings: Profile (photo, name, mobile), Password (through Clerk) and Notifications (newsletter). The tab lives in the address. */
export function AccountSettings() {
  const [params, setParams] = useSearchParams();
  const asked = params.get('tab');
  const tab: SettingsTab = SETTINGS_TABS.some((t) => t.id === asked) ? (asked as SettingsTab) : 'profile';

  return (
    <>
      <SectionHead title="Account Settings" sub="Manage your account details, sign-in and emails." />
      <SettingsTabs value={tab} onChange={(t) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true })} />
      <Panel role="tabpanel" id={`settings-panel-${tab}`} aria-labelledby={`settings-tab-${tab}`}>
        {tab === 'profile' && <ProfilePanel />}
        {tab === 'password' && <PasswordPanel />}
        {tab === 'notifications' && <NotificationsPanel />}
      </Panel>
    </>
  );
}
