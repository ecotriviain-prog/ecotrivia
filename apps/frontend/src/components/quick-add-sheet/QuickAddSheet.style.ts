import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { fonts, textStyle } from '@/theme';

export const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: ${({ theme }) => theme.space.xs} 0;
`;

export const Title = styled.h2`
  ${textStyle('titleLg')}
  margin: 0;
  font-family: ${fonts.headline};
  color: ${({ theme }) => theme.colors.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

export const Details = styled(Link)`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 2px;
  align-self: flex-start;
  color: ${({ theme }) => theme.colors.primary};
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
`;

export const Message = styled.p`
  ${textStyle('bodyMd')}
  margin: 0;
  padding: ${({ theme }) => theme.space.lg} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;

  a { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
`;

/** Photo · name and price · quantity, like a cart line. */
export const Line = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

export const Thumb = styled.span`
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.secondaryContainer};

  img, > span { display: block; width: 100%; height: 100%; object-fit: cover; }
  svg { width: 32px; height: 32px; }
`;

export const LineInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;

  > span { ${textStyle('labelMd')} color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;

export const LinePrice = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: ${({ theme }) => theme.space.xs};
  margin: 0;

  strong { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.text}; }
  s { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  em { ${textStyle('labelSm')} font-style: normal; color: ${({ theme }) => theme.colors.success}; }
`;

export const InCart = styled.small`
  ${textStyle('labelSm')}
  color: ${({ theme }) => theme.colors.primary};
`;

/** Full-width bar: "Item total ₹X" on the left, "Confirm ›" on the right. */
export const Confirm = styled.button`
  width: 100%;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  > span:first-child { display: flex; flex-direction: column; align-items: flex-start; text-align: left; }
  small { ${textStyle('labelSm')} opacity: 0.85; }
  strong { ${textStyle('titleMd')} }
  > span:last-child { ${textStyle('labelLg')} display: inline-flex; align-items: center; gap: 2px; font-weight: 700; }

  &:active:not(:disabled) { background: ${({ theme }) => theme.colors.primaryHover}; }
  &:disabled { opacity: 0.55; cursor: not-allowed; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
