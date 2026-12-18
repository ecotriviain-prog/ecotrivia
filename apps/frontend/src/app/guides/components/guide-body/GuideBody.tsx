import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { GuideInline, guideBlocks } from '@ecotrivia/shared-utility';
import { Body } from './GuideBody.style';

/** One run of text: bold, a link (our pages open in the app; others in a new tab) or plain. */
function Inline({ runs }: { runs: GuideInline[] }) {
  return (
    <>
      {runs.map((r, i) => {
        if (r.bold) return <strong key={i}>{r.text}</strong>;
        if (r.href?.startsWith('/')) return <Link key={i} to={r.href}>{r.text}</Link>;
        if (r.href) return <a key={i} href={r.href} target="_blank" rel="noopener noreferrer">{r.text}</a>;
        return <Fragment key={i}>{r.text}</Fragment>;
      })}
    </>
  );
}

/** A guide's article text, from its simple formatting (headings, lists, bold, links). */
export function GuideBody({ body }: { body: string }) {
  return (
    <Body>
      {guideBlocks(body).map((b, i) => {
        if (b.type === 'p') return <p key={i}><Inline runs={b.inline} /></p>;
        if (b.type === 'ul') return <ul key={i}>{b.items.map((item, j) => <li key={j}><Inline runs={item} /></li>)}</ul>;
        const H = b.type;
        return <H key={i} id={b.id}>{b.text}</H>;
      })}
    </Body>
  );
}
