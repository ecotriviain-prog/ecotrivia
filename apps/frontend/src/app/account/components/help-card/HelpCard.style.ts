import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Card = styled.section`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img { width: 44px; height: auto; transform: rotate(-60deg); margin-top: 6px; }
  h2 { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodySm')} margin: 2px 0 ${({ theme }) => theme.space.sm}; color: ${({ theme }) => theme.colors.textSecondary}; }
  a {
    ${textStyle('labelLg')}
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border: 1px solid ${({ theme }) => theme.colors.primaryStrong};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primaryStrong};
    font-weight: 600;
    text-decoration: none;
  }
  a:hover { background: ${({ theme }) => theme.colors.primaryContainer}; }

  ${media.md} { display: none; }
`;
