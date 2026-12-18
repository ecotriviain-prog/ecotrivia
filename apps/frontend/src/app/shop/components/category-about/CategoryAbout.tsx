import { Icon } from '@/components';
import { useQuery } from '@/hooks/useQuery';
import { categoriesApi } from '@/services';
import { About, Faqs, Section, Title } from './CategoryAbout.style';

/**
 * Under a collection's products: what the category is about and its common questions, written in
 * Admin › Categories. Search engines read this text too (the server puts it in the page copy).
 */
export function CategoryAbout({ slug }: { slug: string }) {
  const { data } = useQuery(`category-content:${slug}`, () => categoriesApi.content(slug));
  if (!data || (!data.about && !data.faqs.length)) return null;
  const paragraphs = data.about.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <Section>
      {paragraphs.length > 0 && (
        <About aria-labelledby="category-about">
          <Title id="category-about">About {data.name}</Title>
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </About>
      )}
      {data.faqs.length > 0 && (
        <div aria-labelledby="category-faqs" role="region">
          <Title id="category-faqs">{data.name}: common questions</Title>
          <Faqs>
            {data.faqs.map((f, i) => (
              <details key={i}>
                <summary><h3>{f.question}</h3><Icon name="chevronDown" size={20} /></summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </Faqs>
        </div>
      )}
    </Section>
  );
}
