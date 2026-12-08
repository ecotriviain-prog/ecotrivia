import styled from 'styled-components';
import { media } from '@/theme';
import { Aside } from '../../CheckoutPage.style';

export const Fields = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xl};
  min-width: 0;
`;

export const Group = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`;

export const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

/** One item in the summary: photo, name, price. */
export const Item = styled.div`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) 60px;
  gap: ${({ theme }) => theme.space.sm};
  align-items: center;

  > :first-child { aspect-ratio: 1; height: auto; }
`;

/** The summary panel, outlined rather than grey so the grey placeholders show inside it. */
export const Panel = styled(Aside)`
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;
