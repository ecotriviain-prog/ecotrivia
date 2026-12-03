import styled from 'styled-components';

export const Wrapper = styled.div`
  position: relative;

  input { padding-right: 48px; }
`;

export const Toggle = styled.button`
  position: absolute;
  top: 50%;
  right: 4px;
  transform: translateY(-50%);
  width: 40px;
  height: 38px;
  display: grid;
  place-items: center;
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.textMuted};

  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;
