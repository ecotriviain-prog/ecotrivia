import { PRODUCT_FAQ_MAX } from '@ecotrivia/shared-utility';
import { Button, IconButton, Input, TextArea } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { Boxes, Item, List, Tools } from './FaqEditor.style';

export interface FaqDraft {
  key: string;
  question: string;
  answer: string;
}

export const newFaqDraft = (question = '', answer = ''): FaqDraft => ({ key: crypto.randomUUID(), question, answer });

/** A question needs 3+ characters and an answer; a fully blank pair is simply dropped. */
export const faqProblem = (f: FaqDraft) => {
  const q = f.question.trim();
  const a = f.answer.trim();
  if (!q && !a) return undefined;
  if (q.length < 3) return 'question';
  if (!a) return 'answer';
  return undefined;
};

interface Props {
  faqs: FaqDraft[];
  onChange: (faqs: FaqDraft[]) => void;
  showErrors?: boolean;
  disabled?: boolean;
  /** Most questions allowed, and what they belong to (for the "that's the most" note). */
  max?: number;
  owner?: string;
}

/** Questions and answers shown at the bottom of a product page (or under a collection's products). */
export function FaqEditor({ faqs, onChange, showErrors, disabled, max = PRODUCT_FAQ_MAX, owner = 'a product' }: Props) {
  const set = (i: number, patch: Partial<FaqDraft>) => onChange(faqs.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const move = (i: number, delta: -1 | 1) => {
    const next = [...faqs];
    [next[i], next[i + delta]] = [next[i + delta], next[i]];
    onChange(next);
  };

  return (
    <div>
      {faqs.length > 0 && (
        <List>
          {faqs.map((f, i) => {
            const problem = showErrors ? faqProblem(f) : undefined;
            return (
              <Item key={f.key}>
                <Boxes>
                  <Input value={f.question} onChange={(e) => set(i, { question: e.target.value })} maxLength={200}
                    placeholder="How often should I water it?" aria-label={`Question ${i + 1}`} aria-invalid={problem === 'question'} disabled={disabled} />
                  <TextArea value={f.answer} onChange={(e) => set(i, { answer: e.target.value })} maxLength={1000} rows={2}
                    placeholder="Once a week in summer, every two weeks in winter." aria-label={`Answer ${i + 1}`} aria-invalid={problem === 'answer'} disabled={disabled} />
                </Boxes>
                <Tools>
                  <IconButton icon="chevronUp" size="sm" aria-label={`Move question ${i + 1} up`} disabled={disabled || i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="chevronDown" size="sm" aria-label={`Move question ${i + 1} down`} disabled={disabled || i === faqs.length - 1} onClick={() => move(i, 1)} />
                  <IconButton icon="trash" size="sm" aria-label={`Remove question ${i + 1}`} disabled={disabled} onClick={() => onChange(faqs.filter((_, j) => j !== i))} />
                </Tools>
              </Item>
            );
          })}
        </List>
      )}
      {faqs.length < max ? (
        <Button type="button" variant="outlined" size="sm" startIcon="plus" disabled={disabled} onClick={() => onChange([...faqs, newFaqDraft()])}>
          Add question
        </Button>
      ) : (
        <Hint>That's the most questions {owner} can have ({max}).</Hint>
      )}
    </div>
  );
}
