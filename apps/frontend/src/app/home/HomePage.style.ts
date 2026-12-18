import styled from 'styled-components';

/** On the page for search engines and screen readers, not on screen (the banners say it in pictures). */
export const HiddenHeading = styled.h1`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;

export const Page = styled.div`
  display: flex;
  flex-direction: column;
`;
