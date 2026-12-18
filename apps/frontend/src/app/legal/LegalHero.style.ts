import styled from 'styled-components';
import { media, textStyle } from '@/theme';

// ---- hero: a pale green wash on the left, the garden photo fading in on the right ----

export const Hero = styled.header`
  position: relative;
  overflow: hidden;
  min-height: 240px;
  display: grid;
  align-content: center;
  padding: ${({ theme }) => theme.space.xxl};
  border-radius: ${({ theme }) => theme.radius.lg};
  background:
    radial-gradient(70% 120% at 0% 0%, ${({ theme }) => theme.colors.primaryContainer} 0%, transparent 65%),
    linear-gradient(180deg, ${({ theme }) => theme.colors.surfaceContainer} 0%, ${({ theme }) => theme.colors.background} 100%);
  box-shadow: ${({ theme }) => theme.shadow.sm};

  ${media.sm} {
    min-height: 0;
    padding: ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.lg} 150px;
  }
`;

export const HeroPhoto = styled.picture`
  position: absolute;
  inset: 0 0 0 auto;
  width: 62%;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 55% 60%;
    display: block;
    mask-image: linear-gradient(to right, transparent 0%, #000 40%);
  }

  ${media.sm} {
    inset: auto 0 0 0;
    width: 100%;
    height: 150px;
    img { mask-image: linear-gradient(to bottom, transparent 0%, #000 45%); }
  }
`;

export const HeroText = styled.div`
  position: relative;
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  max-width: 460px;

  && p { ${textStyle('titleLg')} font-weight: 400; color: ${({ theme }) => theme.colors.text}; }

  &::after {
    content: '';
    width: 72px;
    height: 3px;
    margin-top: ${({ theme }) => theme.space.xs};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
  }
`;

export const Intro = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 820px;
  padding: 0 ${({ theme }) => theme.space.xs};
`;

export const Updated = styled.p`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  && { color: ${({ theme }) => theme.colors.text}; }
`;
