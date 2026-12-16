import { Icon, type IconName } from '@/components';
import { Tab, Tabs } from './SettingsTabs.style';

export type SettingsTab = 'profile' | 'password' | 'notifications';

export const SETTINGS_TABS: { id: SettingsTab; label: string; icon: IconName }[] = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'password', label: 'Password', icon: 'lock' },
  { id: 'notifications', label: 'Notifications', icon: 'mail' },
];

/** Profile / Password / Notifications as big pill buttons; they slide sideways on phones. */
export function SettingsTabs({ value, onChange }: { value: SettingsTab; onChange: (t: SettingsTab) => void }) {
  return (
    <Tabs role="tablist" aria-label="Settings">
      {SETTINGS_TABS.map((t) => (
        <Tab
          key={t.id}
          id={`settings-tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          aria-controls={`settings-panel-${t.id}`}
          $on={t.id === value}
          onClick={() => onChange(t.id)}
        >
          <Icon name={t.icon} size={18} /> {t.label}
        </Tab>
      ))}
    </Tabs>
  );
}
