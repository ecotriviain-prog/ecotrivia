import styled from 'styled-components';

/** Rounded tray holding square icon buttons — the design system's nav pattern. */
export const NavPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xxs};
  padding: ${({ theme }) => theme.space.xxs};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainerHigh};
`;
