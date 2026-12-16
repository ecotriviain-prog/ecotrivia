import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Split = styled.div`
  display: grid;
  grid-template-columns: 5fr 7fr;
  min-height: 600px;

  ${media.md} { grid-template-columns: 1fr; min-height: 0; }
`;

export const BrandPanel = styled.aside`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xl};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.onPrimary};
  background:
    radial-gradient(circle at 110% 0%, ${({ theme }) => theme.palette.tertiary[60]}55 0, transparent 45%),
    radial-gradient(circle at -10% 110%, ${({ theme }) => theme.palette.primary[50]}88 0, transparent 55%),
    ${({ theme }) => theme.colors.primaryStrong};

  > img { align-self: flex-start; margin-bottom: auto; }

  ${media.md} { display: none; }
`;

export const BrandTitle = styled.p`
  ${textStyle('displaySm')}
`;

export const BrandText = styled.p`
  ${textStyle('bodyLg')}
  color: ${({ theme }) => theme.palette.primary[80]};
`;

export const Perks = styled.ul`
  list-style: none;
  margin: ${({ theme }) => theme.space.sm} 0 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`;

export const Perk = styled.li`
  ${textStyle('labelLg')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};

  svg {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    padding: 7px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.palette.primary[100]}1F;
    color: ${({ theme }) => theme.palette.primary[90]};
  }
`;

export const FormPane = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.lg};

  ${media.sm} { padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md}; }
`;

export const Tabs = styled.div`
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  margin-right: ${({ theme }) => theme.space.xl}; /* clear the close button */
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  &[hidden] { display: none; }
`;

export const Tab = styled.button`
  ${textStyle('labelLg')}
  min-height: 40px;
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.base}, color ${({ theme }) => theme.transition.base};

  &[aria-selected='true'] {
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${({ theme }) => theme.shadow.sm};
  }
`;

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding-top: ${({ theme }) => theme.space.lg};
`;

export const Heading = styled.h2`
  ${textStyle('headlineMd')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Subheading = styled.p`
  ${textStyle('bodyMd')}
  margin-top: ${({ theme }) => theme.space.xxs};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/** Why the dialog opened (e.g. saving to the wishlist), in a soft green strip. */
export const Reason = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};
  font-weight: 600;
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.error}; }
`;

export const Divider = styled.div`
  ${textStyle('labelMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.colors.outlineVariant};
  }
`;

export const Legal = styled.p`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
`;
