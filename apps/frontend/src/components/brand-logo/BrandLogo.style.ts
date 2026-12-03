import styled from 'styled-components';

export const LogoImage = styled.img<{ $height: number }>`
  display: block;
  height: ${({ $height }) => $height}px;
  width: auto;
  object-fit: contain;
  user-select: none;
`;
