import { PRODUCT_SORT_LABEL, PRODUCT_SORTS, ProductSort } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { BottomSheet, Icon } from '@/components';
import { Option, Options, Trigger } from './SortSheet.style';

interface Props {
  value: ProductSort;
  onChange: (sort: ProductSort) => void;
}

/**
 * Phones: "Sort ▾" opens a sheet from the bottom with the choices as big rows, like Ugaoo,
 * instead of the phone's own tiny select wheel. Picking one applies it and closes the sheet.
 */
export function SortSheet({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const pick = (s: ProductSort) => {
    setOpen(false);
    if (s !== value) onChange(s);
  };

  return (
    <>
      <Trigger type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`Sort by: ${PRODUCT_SORT_LABEL[value]}`}>
        <span>Sort</span>
        <small>{PRODUCT_SORT_LABEL[value]}</small>
        <Icon name="chevronDown" size={18} />
      </Trigger>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Sort by">
        <Options>
          {PRODUCT_SORTS.map((s) => (
            <li key={s}>
              <Option type="button" aria-pressed={s === value} onClick={() => pick(s)}>
                {PRODUCT_SORT_LABEL[s]}
                {s === value && <Icon name="check" size={20} />}
              </Option>
            </li>
          ))}
        </Options>
      </BottomSheet>
    </>
  );
}
