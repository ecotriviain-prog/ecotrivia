import { PRODUCT_LIMITS } from '@ecotrivia/shared-utility';
import { Button, IconButton, Input, TextArea } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { Boxes, Item, List, Tools } from '../faq-editor/FaqEditor.style';

export interface StoryDraft {
  key: string;
  heading: string;
  text: string;
}

export const newStoryDraft = (heading = '', text = ''): StoryDraft => ({ key: crypto.randomUUID(), heading, text });

/** A block needs a heading (2+ characters) and text; a fully blank block is simply dropped. */
export const storyProblem = (b: StoryDraft) => {
  const h = b.heading.trim();
  const t = b.text.trim();
  if (!h && !t) return undefined;
  if (h.length < 2) return 'heading';
  if (!t) return 'text';
  return undefined;
};

interface Props {
  blocks: StoryDraft[];
  onChange: (blocks: StoryDraft[]) => void;
  showErrors?: boolean;
  disabled?: boolean;
}

/** The "More about" article: headed blocks of text near the bottom of the product page. */
export function StoryEditor({ blocks, onChange, showErrors, disabled }: Props) {
  const set = (i: number, patch: Partial<StoryDraft>) => onChange(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const move = (i: number, delta: -1 | 1) => {
    const next = [...blocks];
    [next[i], next[i + delta]] = [next[i + delta], next[i]];
    onChange(next);
  };

  return (
    <div>
      {blocks.length > 0 && (
        <List>
          {blocks.map((b, i) => {
            const problem = showErrors ? storyProblem(b) : undefined;
            return (
              <Item key={b.key}>
                <Boxes>
                  <Input value={b.heading} onChange={(e) => set(i, { heading: e.target.value })} maxLength={PRODUCT_LIMITS.storyHeadingMax}
                    placeholder="Why drainage matters" aria-label={`Heading ${i + 1}`} aria-invalid={problem === 'heading'} disabled={disabled} />
                  <TextArea value={b.text} onChange={(e) => set(i, { text: e.target.value })} maxLength={PRODUCT_LIMITS.storyTextMax} rows={4}
                    placeholder="A few sentences. Leave an empty line to start a new paragraph." aria-label={`Text ${i + 1}`} aria-invalid={problem === 'text'} disabled={disabled} />
                </Boxes>
                <Tools>
                  <IconButton icon="chevronUp" size="sm" aria-label={`Move block ${i + 1} up`} disabled={disabled || i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="chevronDown" size="sm" aria-label={`Move block ${i + 1} down`} disabled={disabled || i === blocks.length - 1} onClick={() => move(i, 1)} />
                  <IconButton icon="trash" size="sm" aria-label={`Remove block ${i + 1}`} disabled={disabled} onClick={() => onChange(blocks.filter((_, j) => j !== i))} />
                </Tools>
              </Item>
            );
          })}
        </List>
      )}
      {blocks.length < PRODUCT_LIMITS.maxStoryBlocks ? (
        <Button type="button" variant="outlined" size="sm" startIcon="plus" disabled={disabled} onClick={() => onChange([...blocks, newStoryDraft()])}>
          Add block
        </Button>
      ) : (
        <Hint>That's the most blocks an article can have ({PRODUCT_LIMITS.maxStoryBlocks}).</Hint>
      )}
    </div>
  );
}
