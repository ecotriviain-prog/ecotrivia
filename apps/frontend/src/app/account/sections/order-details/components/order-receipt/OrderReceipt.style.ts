import styled, { createGlobalStyle } from 'styled-components';

/** While this page prints, only the receipt shows. */
export const PrintOnly = createGlobalStyle`
  @media print {
    @page { margin: 16mm; }
    body * { visibility: hidden !important; }
    [data-receipt], [data-receipt] * { visibility: visible !important; }
    [data-receipt] { position: absolute; inset: 0 auto auto 0; width: 100%; }
  }
`;

export const Receipt = styled.article`
  display: none;

  @media print {
    display: block;
    color: #111;
    background: #fff;
    font: 12pt/1.45 ${({ theme }) => theme.fonts.body};

    header { display: flex; justify-content: space-between; gap: 24px; padding-bottom: 12px; border-bottom: 2px solid #111; }
    h1 { margin: 0; font: 700 22pt/1.1 ${({ theme }) => theme.fonts.headline}; }
    header p { margin: 2px 0 0; color: #444; }
    dl { margin: 0; display: grid; gap: 2px; text-align: right; }
    dl div { display: flex; gap: 8px; justify-content: flex-end; }
    dt { color: #555; }
    dd { margin: 0; font-weight: 600; }
    section { margin: 16px 0; }
    h2 { margin: 0 0 4px; font-size: 11pt; text-transform: uppercase; letter-spacing: 0.06em; color: #555; }
    section p { margin: 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 6px 4px; text-align: right; border-bottom: 1px solid #ddd; }
    th:first-child, td:first-child { text-align: left; }
    thead th { font-size: 10pt; text-transform: uppercase; color: #555; border-bottom: 1.5px solid #111; }
    tfoot td { border: none; padding: 3px 4px; }
    tfoot tr:last-child th { border-top: 2px solid #111; border-bottom: none; font-size: 13pt; }
    footer { margin-top: 24px; font-size: 10pt; color: #555; }
  }
`;
