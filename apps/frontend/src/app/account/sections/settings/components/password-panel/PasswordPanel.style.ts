import styled from 'styled-components';
import { textStyle } from '@/theme';

export { Cards, Done, Foot } from '../profile-panel/ProfilePanel.style';

export const Ways = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;

  li {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    padding: 12px 0;
    & + li { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  }
  li > svg:first-child { flex-shrink: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  li > svg:last-child:not(:first-child) { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  span { ${textStyle('bodySm')} flex: 1; display: grid; min-width: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
`;

/** The emailed-code box that appears when Clerk asks the person to confirm it's them. */
export const CodeStep = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  > div:last-child { display: flex; gap: ${({ theme }) => theme.space.xs}; }
`;
