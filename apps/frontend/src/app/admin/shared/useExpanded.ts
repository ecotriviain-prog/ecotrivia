import { useCallback, useState } from 'react';

/**
 * Which tree rows are open in an admin table. Everything starts collapsed, so a long
 * tree reads as its top level first; open one branch, or all of them, as needed.
 */
export function useExpanded() {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());

  const isOpen = useCallback((id: string) => open.has(id), [open]);

  const toggle = useCallback(
    (id: string) =>
      setOpen((cur) => {
        const next = new Set(cur);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );

  /** Opens a row (e.g. after adding something inside it, so the new row shows). */
  const reveal = useCallback((id: string) => setOpen((cur) => (cur.has(id) ? cur : new Set(cur).add(id))), []);

  const expandAll = useCallback((ids: string[]) => setOpen(new Set(ids)), []);
  const collapseAll = useCallback(() => setOpen(new Set()), []);

  return { isOpen, toggle, reveal, expandAll, collapseAll, openCount: open.size };
}
