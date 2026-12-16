import { ReactNode } from 'react';
import { Head } from './SectionHead.style';

/** Big serif title and a line under it, with an optional control (a filter) on the right. */
export function SectionHead({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <Head>
      <div>
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
      {action}
    </Head>
  );
}
