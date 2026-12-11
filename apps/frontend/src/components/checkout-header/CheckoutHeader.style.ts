import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';
import { Container } from '../container';

export const Bar = styled.header`
  background: ${({ theme }) => theme.colors.background};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

/** Back to cart · logo · secure note. The logo stays centred whatever the side widths. */
export const Row = styled(Container)`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: 72px;

  ${media.sm} { height: 56px; }
`;

export const BackLink = styled(Link)`
  ${textStyle('labelLg')}
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  min-height: 44px;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: none;

  &:hover span { text-decoration: underline; }

  /* Phone: arrow only (the link keeps its accessible name). */
  ${media.sm} {
    min-width: 44px;
    span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  }
`;

export const Logo = styled(Link)`
  display: inline-flex;
  align-items: center;

  ${media.sm} {
    img { height: 38px; width: auto; }
  }
`;

export const Secure = styled.p`
  ${textStyle('labelMd')}
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xxs};
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;

  /* Phone: lock only; the words stay for screen readers. */
  ${media.sm} {
    span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  }
`;
