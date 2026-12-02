import styled from 'styled-components';
import { PageSection } from '@/components';

export const Section = styled(PageSection).attrs({ $tone: 'muted' as const })`
  border-radius: ${({ theme }) => theme.radius.lg} ${({ theme }) => theme.radius.lg} 0 0;
`;
