import { Icon } from '@/components';
import { Box, Fold, Folds, Note, Ticks } from './AboutBox.style';

interface Props {
  paragraphs: string[];
  reasons: string[];
  /** One short line under the ticks, e.g. "Seeds per packet: 135". */
  note?: string;
  /** Step-by-step guides as fold-outs (Sowing … Harvesting). */
  guides: { title: string; items: string[] }[];
}

/** The right-column "About" box of a seed page: description, ticks, then each growing step folded. */
export function AboutBox({ paragraphs, reasons, note, guides }: Props) {
  if (!paragraphs.length && !reasons.length && !note && !guides.length) return null;
  return (
    <Box aria-labelledby="about-title">
      <h2 id="about-title">About this product</h2>
      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      {reasons.length > 0 && (
        <Ticks>{reasons.map((r, i) => <li key={i}><Icon name="check" size={16} />{r}</li>)}</Ticks>
      )}
      {note && <Note>{note}</Note>}
      {guides.length > 0 && (
        <Folds>
          {guides.map((g) => (
            <Fold key={g.title}>
              <summary><h3>{g.title}</h3><Icon name="chevronDown" size={18} /></summary>
              <ol>{g.items.map((item, i) => <li key={i}>{item}</li>)}</ol>
            </Fold>
          ))}
        </Folds>
      )}
    </Box>
  );
}
