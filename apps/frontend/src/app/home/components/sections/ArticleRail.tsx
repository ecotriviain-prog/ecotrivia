import type { HomeSection } from '@ecotrivia/shared-utility';
import { Rail } from '@/components';
import { Article, ArticleBody, ArticleMedia, Excerpt, ReadMore } from './ArticleRail.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';
import { SmartLink } from './shared/SmartLink';

/** ARTICLES: guide / blog cards: picture, title, a short excerpt and "Read more". */
export function ArticleRail({ section }: { section: HomeSection }) {
  const items = section.items.filter((i) => i.title && i.linkUrl);
  if (!items.length) return null;
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <Rail label={section.title ?? 'Articles'}>
        {items.map((i) => (
          <Article key={i.id}>
            {i.image && <ArticleMedia><Picture variants={i.image} alt="" sizes="(max-width: 600px) 70vw, 300px" /></ArticleMedia>}
            <ArticleBody>
              <h3><SmartLink to={i.linkUrl!}>{i.title}</SmartLink></h3>
              {i.text && <Excerpt>{i.text}</Excerpt>}
              <ReadMore aria-hidden>Read more</ReadMore>
            </ArticleBody>
          </Article>
        ))}
      </Rail>
    </SectionShell>
  );
}
