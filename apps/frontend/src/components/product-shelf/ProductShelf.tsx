import type { Product } from '@ecotrivia/shared-utility';
import { useId } from 'react';
import { ProductCard } from '../product-card';
import { Rail } from '../rail';
import { Shelf, Title } from './ProductShelf.style';

interface Props {
  title: string;
  products: Product[];
  centered?: boolean;
}

/** A heading over a sliding row of product cards ("You may also like", "Recently viewed"). */
export function ProductShelf({ title, products, centered }: Props) {
  const id = useId();
  if (!products.length) return null;
  return (
    <Shelf aria-labelledby={id}>
      <Title id={id} $centered={centered}>{title}</Title>
      <Rail label={title}>
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </Rail>
    </Shelf>
  );
}
