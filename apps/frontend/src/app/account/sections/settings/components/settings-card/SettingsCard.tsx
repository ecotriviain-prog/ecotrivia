import type { ReactNode } from 'react';
import { Body, Card, Head } from './SettingsCard.style';

/** A white card with a serif title and a line under it. */
export function SettingsCard({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const id = `card-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <Card aria-labelledby={id}>
      <Head>
        <h3 id={id}>{title}</h3>
        <p>{sub}</p>
      </Head>
      <Body>{children}</Body>
    </Card>
  );
}
