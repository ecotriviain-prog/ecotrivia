import { InputHTMLAttributes } from 'react';
import { Icon } from '../icon';
import { StyledInput, Wrapper } from './SearchInput.style';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { className?: string };

export function SearchInput({ className, placeholder = 'Search', ...rest }: Props) {
  return (
    <Wrapper className={className}>
      <Icon name="search" size={20} />
      <StyledInput type="search" placeholder={placeholder} aria-label={rest['aria-label'] ?? placeholder} {...rest} />
    </Wrapper>
  );
}
