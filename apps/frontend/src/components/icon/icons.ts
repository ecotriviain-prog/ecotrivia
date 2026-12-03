/** Circle as a path so every icon is a list of path strings. */
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** 24×24 stroke icons (outlined style, matching the design system). */
export const ICONS = {
  search: [circle(11, 11, 7), 'M20 20l-4.2-4.2'],
  home: ['M4 10.5 12 4l8 6.5V20H14.5v-5.5h-5V20H4z'],
  user: [circle(12, 8, 4), 'M4.5 20c.8-3.6 3.8-6 7.5-6s6.7 2.4 7.5 6'],
  cart: ['M3 4h2.2l2.3 11h10.8L20.5 7H6.3', circle(9.5, 19.5, 1.3), circle(17, 19.5, 1.3)],
  edit: ['M4 20h3.8L19 8.8 15.2 5 4 16.2z', 'M13.5 6.7l3.8 3.8'],
  tag: ['M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z', circle(8, 8, 1.4)],
  trash: ['M4.5 7h15', 'M9.5 7V4.5h5V7', 'M6.5 7l.9 13h9.2l.9-13', 'M10.5 11v5.5', 'M13.5 11v5.5'],
  wand: ['M4 20 15 9', 'M13.5 7.5l3 3', 'M18 3v3M16.5 4.5h3', 'M20 9v2M19 10h2', 'M10 3v2M9 4h2'],
  shapes: ['M12 3.5 16.5 11h-9z', 'M4 14h6v6H4z', circle(17, 17, 3)],
  sprout: ['M12 21v-8', 'M12 13c0-3.9-3-6.5-7.5-6.5 0 3.9 3 6.5 7.5 6.5z', 'M12 11c0-3.4 2.6-6 7.5-6 0 3.4-2.6 6-7.5 6z'],
  leaf: ['M5 19c0-8.5 5.5-14 15-14.5C19.5 14 14 19.5 5.5 19.5', 'M5 19.5 13 11.5'],
  plus: ['M12 5v14M5 12h14'],
  minus: ['M5 12h14'],
  close: ['M6 6l12 12M18 6 6 18'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  arrowRight: ['M5 12h14', 'M13 6l6 6-6 6'],
  chevronLeft: ['M15 6l-6 6 6 6'],
  chevronRight: ['M9 6l6 6-6 6'],
  truck: ['M3 6h11v10H3z', 'M14 9.5h4l3 3V16h-7', circle(7, 18, 2), circle(17, 18, 2)],
  returns: ['M4 12a8 8 0 1 0 2.4-5.7L4 8.5', 'M4 4v4.5h4.5'],
  chat: ['M4 5h16v11H9l-5 4z', 'M8.5 10.5h7'],
  star: ['M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z'],
  package: ['M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z', 'M3.5 7.5 12 11.5l8.5-4', 'M12 11.5v9'],
  logout: ['M14 4h5v16h-5', 'M10 16.5 5.5 12 10 7.5', 'M5.5 12H15'],
  alert: ['M12 4 2.5 20h19z', 'M12 10v4.5', 'M12 17.2v.3'],
  mail: ['M3.5 5.5h17v13h-17z', 'M3.5 6.5l8.5 6.5 8.5-6.5'],
  dashboard: ['M4 4h7v7H4z', 'M13 4h7v4h-7z', 'M13 10h7v10h-7z', 'M4 13h7v7H4z'],
  megaphone: ['M4 10v4h3l8 4V6L7 10z', 'M18 9.5a3.5 3.5 0 0 1 0 5', 'M7 14l1.5 5h2.5L10 15.5'],
  chevronUp: ['M6 15l6-6 6 6'],
  eye: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', circle(12, 12, 3)],
  eyeOff: ['M3 3l18 18', 'M10.6 6a9.6 9.6 0 0 1 1.4-.1C18 5.9 21.5 12 21.5 12a17 17 0 0 1-3 3.6', 'M6.6 6.6C4 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.9 0 3.5-.6 4.9-1.5', 'M9.9 9.9a3 3 0 0 0 4.2 4.2'],
  lock: ['M5.5 10.5h13v10h-13z', 'M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3'],
  shield: ['M12 3.5 19 6v5.5c0 4.3-3 7.7-7 9-4-1.3-7-4.7-7-9V6z', 'M9 12l2 2 4-4'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4.5 6h.01', 'M4.5 12h.01', 'M4.5 18h.01'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
  chevronDown: ['M6 9l6 6 6-6'],
} as const;

export type IconName = keyof typeof ICONS;
