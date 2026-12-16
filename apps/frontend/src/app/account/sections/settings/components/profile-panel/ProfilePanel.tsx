import { useUser } from '@clerk/react';
import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { Button, Field, FormError, Icon, Input, PhoneInput } from '@/components';
import { useAuth } from '@/context';
import { clerkErrorMessage } from '@/services';
import { SettingsCard } from '../settings-card';
import { Avatar, Cards, Done, Foot, Hint, PhotoRow } from './ProfilePanel.style';

const PHOTO_MAX_MB = 10;

/**
 * Profile: photo, name and mobile. Clerk holds the name and photo (and the mobile, in its metadata),
 * so changes go to Clerk first and are then copied into our database; the email is the sign-in one.
 */
export function ProfilePanel() {
  const { user, refresh } = useAuth();
  const { user: clerkUser } = useUser();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState((user?.phone ?? '').replace(/\D/g, '').slice(-10));
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user || !clerkUser) return null;
  const startPhone = (user.phone ?? '').replace(/\D/g, '').slice(-10);
  const dirty = name.trim() !== user.name || phone !== startPhone;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(undefined);
    setDone(undefined);
    try {
      const [firstName, ...rest] = name.trim().split(/\s+/);
      await clerkUser.update({
        firstName,
        lastName: rest.join(' '),
        unsafeMetadata: { ...clerkUser.unsafeMetadata, phone },
      });
      await refresh();
      setDone('Your details are saved.');
    } catch (err) {
      setError(clerkErrorMessage(err, 'We couldn’t save your details. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const changePhoto = async (file: File | null) => {
    setError(undefined);
    setDone(undefined);
    if (file && file.size > PHOTO_MAX_MB * 1024 * 1024) {
      setError(`Please choose a photo under ${PHOTO_MAX_MB} MB.`);
      return;
    }
    setPhotoBusy(true);
    try {
      await clerkUser.setProfileImage({ file });
      await clerkUser.reload();
      setDone(file ? 'Your photo is updated.' : 'Your photo is removed.');
    } catch (err) {
      setError(clerkErrorMessage(err, 'We couldn’t change your photo. Please try a different one.'));
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <form onSubmit={save}>
      <Cards>
        <SettingsCard title="Personal Information" sub="Update your personal details">
          <PhotoRow>
            <Avatar aria-hidden>
              {clerkUser.hasImage ? <img src={clerkUser.imageUrl} alt="" width={88} height={88} /> : user.name.trim().charAt(0).toUpperCase()}
            </Avatar>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) => void changePhoto(e.target.files?.[0] ?? null)}
              />
              <Button type="button" variant="outlined" size="sm" startIcon="image" onClick={() => fileRef.current?.click()} disabled={photoBusy}>
                {photoBusy ? 'Saving…' : clerkUser.hasImage ? 'Change photo' : 'Add photo'}
              </Button>
              {clerkUser.hasImage && (
                <Button type="button" variant="ghost" size="sm" onClick={() => void changePhoto(null)} disabled={photoBusy}>Remove</Button>
              )}
              <Hint>JPG, PNG or WebP, up to {PHOTO_MAX_MB} MB.</Hint>
            </div>
          </PhotoRow>
          <Field>
            Full name
            <Input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field>
            Email address
            <Input type="email" value={user.email} disabled aria-describedby="email-hint" />
            <Hint id="email-hint">Your sign-in email. To change it, please contact us.</Hint>
          </Field>
        </SettingsCard>

        <SettingsCard title="Contact Information" sub="For delivery calls and order updates">
          <Field>
            Mobile number
            <PhoneInput value={phone} onChange={setPhone} aria-label="Mobile number" pattern="[6-9][0-9]{9}" title="10-digit mobile number" />
          </Field>
          <Hint>Checkout fills this in for you. Saved addresses keep their own phone numbers.</Hint>
        </SettingsCard>
      </Cards>

      <Foot>
        {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        {done && <Done role="status"><Icon name="check" size={18} /> {done}</Done>}
        <Button type="submit" startIcon="lock" disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
      </Foot>
    </form>
  );
}
