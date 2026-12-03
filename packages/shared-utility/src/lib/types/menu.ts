/** Deepest level of the header menu: top item → column → link. */
export const MENU_MAX_DEPTH = 3;
export const MENU_LABEL_MAX_LENGTH = 40;

/** One entry of the store's header menu, with its dropdown children. */
export interface NavMenuNode {
  id: string;
  label: string;
  /** Absent for a heading that only opens its dropdown / groups links. */
  href?: string;
  emoji?: string;
  isHighlighted: boolean;
  children: NavMenuNode[];
}

/** A menu row as the admin edits it (flat; parentId builds the tree). */
export interface AdminMenuItem {
  id: string;
  parentId: string | null;
  label: string;
  categoryId: string | null;
  /** Name of the linked category, for display. */
  categoryName: string | null;
  url: string | null;
  emoji: string | null;
  isHighlighted: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface MenuItemInput {
  label: string;
  parentId?: string | null;
  categoryId?: string | null;
  url?: string | null;
  emoji?: string | null;
  isHighlighted?: boolean;
  isActive?: boolean;
}
