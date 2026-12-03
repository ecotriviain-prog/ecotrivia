import { ReactNode } from 'react';
import { BrandLogo, Heading, Text } from '@/components';
import { FormCard, FormPane, Showcase, ShowcaseText, ShowcaseTitle, Split } from './Auth.style';

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Split layout: brand panel on the left, form on the right. */
export function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <Split>
      <Showcase>
        <BrandLogo variant="mark" height={96} />
        <ShowcaseTitle>Grow something beautiful.</ShowcaseTitle>
        <ShowcaseText>Track your orders, save your details for faster checkout and get planting tips made for you.</ShowcaseText>
      </Showcase>
      <FormPane>
        <FormCard>
          <div>
            <Heading level={1} variant="displaySm">{title}</Heading>
            <Text tone="secondary">{subtitle}</Text>
          </div>
          {children}
        </FormCard>
      </FormPane>
    </Split>
  );
}
