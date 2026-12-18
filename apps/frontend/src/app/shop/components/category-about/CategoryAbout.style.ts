import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Side by side on wide screens (about | questions), stacked below 900px. */
export const Section = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
  align-items: start;
  gap: ${({ theme }) => theme.space.xxl};
  margin-top: ${({ theme }) => theme.space.xxl};
  padding-top: ${({ theme }) => theme.space.xl};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  ${media.sm} { gap: ${({ theme }) => theme.space.xl}; margin-top: ${({ theme }) => theme.space.xl}; }
`;

export const Title = styled.h2`
  ${textStyle('headlineSm')}
  margin: 0 0 ${({ theme }) => theme.space.md};
  color: ${({ theme }) => theme.colors.text};
  overflow-wrap: anywhere;
`;

export const About = styled.div`
  p {
    ${textStyle('bodyMd')}
    margin: 0 0 ${({ theme }) => theme.space.md};
    color: ${({ theme }) => theme.colors.textSecondary};
    overflow-wrap: anywhere;
  }
`;

export const Faqs = styled.div`
  display: grid;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  details { border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.md} 0;
    cursor: pointer;
    list-style: none;
    color: ${({ theme }) => theme.colors.text};

    &::-webkit-details-marker { display: none; }
    &:hover h3 { color: ${({ theme }) => theme.colors.primary}; }
    &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
    svg { flex-shrink: 0; transition: transform ${({ theme }) => theme.transition.base}; color: ${({ theme }) => theme.colors.textSecondary}; }
  }
  details[open] summary svg { transform: rotate(180deg); }
  h3 { ${textStyle('titleMd')} margin: 0; overflow-wrap: anywhere; }
  p {
    ${textStyle('bodyMd')}
    margin: 0 0 ${({ theme }) => theme.space.md};
    color: ${({ theme }) => theme.colors.textSecondary};
    overflow-wrap: anywhere;
  }
`;
