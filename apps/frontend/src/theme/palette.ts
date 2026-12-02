/**
 * "Botanical Living" tonal palettes.
 * Each key colour has tones from 0 (black) to 100 (white); the key colour itself is marked.
 */
export const palette = {
  primary: {
    0: '#000000',
    10: '#002112',
    20: '#0B3823',
    30: '#234B35', // key
    40: '#3A6A4E',
    50: '#548366',
    60: '#6E9D7F',
    70: '#88B899',
    80: '#A3D4B3',
    90: '#C2EECF',
    95: '#D4FFE0',
    100: '#FFFFFF',
  },
  secondary: {
    0: '#000000',
    10: '#141F0F',
    20: '#283423',
    30: '#3E4B38',
    40: '#55634F',
    50: '#6E7C66',
    60: '#87967F',
    70: '#A8B99A', // key
    80: '#BDCDAF',
    90: '#D9E5CE',
    95: '#E8F6DC',
    100: '#FFFFFF',
  },
  tertiary: {
    0: '#000000',
    10: '#380D00',
    20: '#561E04',
    30: '#6F3417',
    40: '#8D4B2B',
    50: '#AB6340',
    60: '#C47B55', // key
    70: '#E6956C',
    80: '#FFB595',
    90: '#FFDBCC',
    95: '#FFEDE6',
    100: '#FFFFFF',
  },
  neutral: {
    0: '#000000',
    10: '#181D19',
    20: '#252B25', // key
    25: '#2E342F',
    30: '#414942',
    40: '#59605A',
    50: '#727972',
    60: '#8C938B',
    70: '#A6ADA5',
    80: '#C2C8C0',
    90: '#DEE4DB',
    95: '#EAEFE6',
    98: '#F5F8F1',
    100: '#FFFFFF',
  },
  error: {
    40: '#BA1A1A',
    90: '#FFDAD6',
  },
} as const;
