import type { ProductStoryBlock } from '@ecotrivia/shared-utility';
import { Article, Block } from './StoryBlock.style';

const paragraphsOf = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** The product's "More about" article: headed blocks of text, written by the admin for this product. */
export function StoryBlock({ name, blocks }: { name: string; blocks: ProductStoryBlock[] }) {
  if (!blocks.length) return null;
  return (
    <Article aria-labelledby="story-title">
      <h2 id="story-title">More about {name}</h2>
      {blocks.map((b, i) => (
        <Block key={i}>
          <h3>{b.heading}</h3>
          {paragraphsOf(b.text).map((p, j) => <p key={j}>{p}</p>)}
        </Block>
      ))}
    </Article>
  );
}
