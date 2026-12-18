import styled from 'styled-components';
import { textStyle } from '@/theme';

export const SlugPreview = styled.code`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
`;

/** "Write" / "Preview" switch above the article box. */
export const BodyTabs = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xxs};

  button {
    ${textStyle('labelMd')}
    padding: ${({ theme }) => theme.space.xxs} ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: transparent;
    color: ${({ theme }) => theme.colors.textSecondary};
    cursor: pointer;
  }
  button[aria-selected='true'] {
    background: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
  }
  button:disabled { opacity: 0.5; cursor: default; }
`;

/** The article as the store will show it. */
export const Preview = styled.div`
  max-height: 520px;
  overflow-y: auto;
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const FormatHelp = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  code {
    padding: 0 4px;
    border-radius: 4px;
    background: ${({ theme }) => theme.colors.surfaceContainer};
    white-space: nowrap;
  }
`;

/** Cover upload beside its explanation. */
export const CoverRow = styled.div`
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: ${({ theme }) => theme.space.lg};
  align-items: start;

  > div {
    ${textStyle('bodySm')}
    display: grid;
    gap: ${({ theme }) => theme.space.sm};
    justify-items: start;
    padding-top: ${({ theme }) => theme.space.lg};
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  p { margin: 0; }
`;
