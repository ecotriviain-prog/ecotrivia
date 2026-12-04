import type { HomeSection } from '@ecotrivia/shared-utility';
import { Container } from '@/components';
import { Box, HelpButton } from './HelpBlock.style';
import { SmartLink } from './shared/SmartLink';

/** HELP: a big rounded call-out with one button ("Need help? Chat with us"). */
export function HelpBlock({ section }: { section: HomeSection }) {
  const { buttonLabel, buttonUrl } = section.config;
  if (!section.title || !buttonLabel || !buttonUrl) return null;
  return (
    <Container as="section" aria-label={section.title}>
      <Box $tone={section.tone}>
        <h2>{section.title}</h2>
        {section.subtitle && <p>{section.subtitle}</p>}
        <HelpButton as={SmartLink} to={buttonUrl} $onDark={section.tone === 'BRAND'}>{buttonLabel}</HelpButton>
      </Box>
    </Container>
  );
}
