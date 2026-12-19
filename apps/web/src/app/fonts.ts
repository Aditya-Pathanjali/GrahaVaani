import { Tiro_Devanagari_Hindi, Tiro_Kannada, Tiro_Tamil, Tiro_Telugu } from 'next/font/google';
import localFont from 'next/font/local';

/**
 * Two families drawn for Indian scripts, so every site language matches: Tiro (headings) and
 * Anek (text). Both are under the SIL Open Font License and served from this site, so visitors'
 * browsers never contact Google. A browser fetches only the scripts a page uses.
 */
const tiroTe = Tiro_Telugu({ weight: '400', subsets: ['latin', 'telugu'], variable: '--f-tiro-te', display: 'swap' });
const tiroHi = Tiro_Devanagari_Hindi({ weight: '400', subsets: ['devanagari'], variable: '--f-tiro-hi', display: 'swap', preload: false });
const tiroKn = Tiro_Kannada({ weight: '400', subsets: ['kannada'], variable: '--f-tiro-kn', display: 'swap', preload: false });
const tiroTa = Tiro_Tamil({ weight: '400', subsets: ['tamil'], variable: '--f-tiro-ta', display: 'swap', preload: false });

// Anek reserves 0.9em above the baseline and 0.6em below, which lifts text off the middle of every
// button, field and menu. 1.06 / 0.44 keeps the same line height and centres it.
// (next/font needs literal values in each call, so they are repeated.)
const anekLatin = localFont({
  src: './fonts-anek/latin.woff2', weight: '100 800', variable: '--f-anek', display: 'swap', adjustFontFallback: false,
  declarations: [{ prop: 'ascent-override', value: '106%' }, { prop: 'descent-override', value: '44%' }],
});
const anekTe = localFont({
  src: './fonts-anek/telugu.woff2', weight: '100 800', variable: '--f-anek-te', display: 'swap', adjustFontFallback: false, preload: false,
  declarations: [{ prop: 'ascent-override', value: '106%' }, { prop: 'descent-override', value: '44%' }, { prop: 'unicode-range', value: 'U+0951-0952, U+0964-0965, U+0C00-0C7F, U+200C-200D, U+25CC' }],
});
const anekHi = localFont({
  src: './fonts-anek/devanagari.woff2', weight: '100 800', variable: '--f-anek-hi', display: 'swap', adjustFontFallback: false, preload: false,
  declarations: [{ prop: 'ascent-override', value: '106%' }, { prop: 'descent-override', value: '44%' }, { prop: 'unicode-range', value: 'U+0900-097F, U+200C-200D, U+20B9, U+25CC, U+A8E0-A8FF' }],
});
const anekKn = localFont({
  src: './fonts-anek/kannada.woff2', weight: '100 800', variable: '--f-anek-kn', display: 'swap', adjustFontFallback: false, preload: false,
  declarations: [{ prop: 'ascent-override', value: '106%' }, { prop: 'descent-override', value: '44%' }, { prop: 'unicode-range', value: 'U+0964-0965, U+0C80-0CF3, U+200C-200D, U+25CC' }],
});
const anekTa = localFont({
  src: './fonts-anek/tamil.woff2', weight: '100 800', variable: '--f-anek-ta', display: 'swap', adjustFontFallback: false, preload: false,
  declarations: [{ prop: 'ascent-override', value: '106%' }, { prop: 'descent-override', value: '44%' }, { prop: 'unicode-range', value: 'U+0964-0965, U+0B82-0BFA, U+200C-200D, U+25CC' }],
});

export const fontVars = [tiroTe, tiroHi, tiroKn, tiroTa, anekLatin, anekTe, anekHi, anekKn, anekTa].map((f) => f.variable).join(' ');
