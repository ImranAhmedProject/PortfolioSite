// Generates the raster brand assets (favicon sizes, Apple icon, PWA icons, Open Graph image) from the vector logo.
// Usage:  npm i -D sharp && node tools/make-brand-assets.mjs
// Optional: SITE_URL=https://your-domain node tools/make-brand-assets.mjs  — prints that address on the Open Graph card (none is hard-coded).
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Single source of truth: public/logo/IA_logo_final.svg. To change the logo, replace that file and run this script again.
// (The on-page mark, src/components/brand/Logo.tsx, holds the same shapes inline so it can follow the theme and animate.)
const MASTER = readFileSync('public/logo/IA_logo_final.svg', 'utf8');
// Artwork = everything inside <svg>, without the full-bleed background square and the hidden helper shape.
const ART = MASTER.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  .replace(/<rect width="1932" height="1932"[^>]*\/>/, '')
  .replace(/<rect [^>]*display="none"[^>]*\/>/, '');

// The master has wide padding around the star. This window frames the star at the same size and centre as the previous
// 64×64 mark did, so favicons, app icons and lock-ups keep their old proportions.
const BOX = { x: 199, y: 198.5, s: 1553 };
const VB = `${BOX.x} ${BOX.y} ${BOX.s} ${BOX.s}`;
const CENTRE = { x: 975.5, y: 975 };

const DISC = /<circle [^>]*fill="#030812"\/>/;
const DARK = { bg: '#07090b', mono: '#e6eef2', art: ART };
const LIGHT = { mono: '#0f1722', art: ART.replace(DISC, '').replace('stroke="#22d3ee"', 'stroke="#2563eb"').replace('fill="#bbdefb"', 'fill="#0f1722"') };

const svg = (inner, w, h, vb) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`;
const nested = (art, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${VB}">${art}</svg>`;
const shrink = (art, k) => `<g transform="translate(${CENTRE.x} ${CENTRE.y}) scale(${k}) translate(${-CENTRE.x} ${-CENTRE.y})">${art}</g>`;
const backdrop = (rx) => `<rect x="${BOX.x}" y="${BOX.y}" width="${BOX.s}" height="${BOX.s}" rx="${rx}" fill="${DARK.bg}"/>`;
const FONT = `font-family="Sora, Inter, 'Segoe UI', system-ui, sans-serif"`;
const siteHost = (process.env.SITE_URL ?? '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

mkdirSync('public/logo', { recursive: true });
mkdirSync('public/icons', { recursive: true });
mkdirSync('public/og', { recursive: true });
writeFileSync('public/logo/mark-dark.svg', svg(DARK.art, 64, 64, VB));
writeFileSync('public/logo/mark-light.svg', svg(LIGHT.art, 64, 64, VB));
// Lock-ups use live text (Sora → system fallback). Outline the text in a vector editor before using them in print.
const lockup = (c) => svg(`${nested(c.art, 0, 4, 64)}<text x="76" y="43" ${FONT} font-size="26" font-weight="650" letter-spacing="-0.6" fill="${c.mono}">Imran Ahmed</text>`, 296, 72, '0 0 296 72');
writeFileSync('public/logo/lockup-dark.svg', lockup(DARK));
writeFileSync('public/logo/lockup-light.svg', lockup(LIGHT));

// App icon: rounded tile (also used as the browser tab icon). Next.js serves src/app/icon.svg automatically.
const tile = (size, pad = 0) => svg(backdrop(Math.round((BOX.s * 14) / 64)) + shrink(DARK.art, 1 - pad), size, size, VB);
writeFileSync('src/app/icon.svg', tile(64));
// PNGs are rasterised straight from the vector at their final pixel size (no up- or down-scaling), so edges stay sharp.
const png = (s, out, pad = 0, maskable = false) =>
  sharp(Buffer.from(maskable ? svg(backdrop(0) + shrink(DARK.art, 0.8), s, s, VB) : tile(s, pad))).png({ compressionLevel: 9 }).toFile(out);
await png(180, 'src/app/apple-icon.png', 0.04);
await png(192, 'public/icons/icon-192.png');
await png(512, 'public/icons/icon-512.png');
await png(512, 'public/icons/maskable-512.png', 0, true);

// Faint one-colour line drawing of the logo for the corner of the share card (ids renamed so they stay unique in the card).
const watermark = ART.replace(DISC, '')
  .replace(/id="/g, 'id="wm-').replace(/url\(#/g, 'url(#wm-')
  .replace('fill="#bbdefb"', 'fill="none" stroke="#22d3ee" stroke-width="12"')
  .replace('stroke-width="50"', 'stroke-width="12"')
  .replace('stroke-width="22"', 'stroke-width="14"')
  .replace(/url\(#wm-bgrad\)|#a04ea6/g, '#22d3ee');

// Open Graph / social share card, 1200×630. Latin text only (no Bangla font is needed or assumed on the build machine).
const og = svg(`
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1115"/><stop offset="1" stop-color="#05070a"/></linearGradient>
    <radialGradient id="r" cx="0.82" cy="0.1" r="0.7"><stop offset="0" stop-color="#22d3ee" stop-opacity="0.26"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#r)"/>
  <g opacity="0.22">${nested(watermark, 700, -40, 537.6)}</g>
  ${nested(DARK.art, 88, 96, 153.6)}
  <text x="88" y="372" ${FONT} font-size="104" font-weight="650" letter-spacing="-3" fill="#e6eef2">Imran Ahmed</text>
  <text x="92" y="440" ${FONT} font-size="38" font-weight="500" fill="#9db0ba">Web developer · PWAs · Firebase</text>
  <rect x="92" y="486" width="160" height="4" rx="2" fill="#22d3ee"/>
  ${siteHost ? `<text x="92" y="552" ${FONT} font-size="28" fill="#6f838e">${xmlEscape(siteHost)}</text>` : ''}`, 1200, 630, '0 0 1200 630');
await sharp(Buffer.from(og), { density: 144 }).resize(1200, 630).png({ compressionLevel: 9 }).toFile('public/og/og-default.png');
console.log('brand assets written');
