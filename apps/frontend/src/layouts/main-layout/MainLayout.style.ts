import styled from 'styled-components';

export const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  /* The phone tab bar and cart banner cover the bottom of the screen: keep the footer clear of them. */
  padding-bottom: calc(var(--bottom-nav-space, 0px) + var(--cart-bar-space, 0px));
`;

export const Main = styled.main`
  flex: 1;
`;
