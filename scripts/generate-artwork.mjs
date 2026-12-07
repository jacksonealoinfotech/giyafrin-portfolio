/**
 * Generates the temporary portfolio artwork in public/work and public/images.
 *
 * Every image is an original SVG composition. Text is converted to vector
 * outlines with opentype.js so the artwork renders with the site's own
 * typefaces even when loaded through <img>. Replace any file with a real
 * JPG/PNG/WebP and update src/features/portfolio/data/projects.ts.
 *
 * Run: node scripts/generate-artwork.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// opentype.js ships as CommonJS; load it through require for Node ESM compatibility.
const { parse: parseFont } = createRequire(import.meta.url)('opentype.js');

const root = path.resolve(import.meta.dirname, '..');
const outWork = path.join(root, 'public/work');
const outImages = path.join(root, 'public/images');
fs.mkdirSync(outWork, { recursive: true });
fs.mkdirSync(outImages, { recursive: true });

function loadFont(rel) {
  const buf = fs.readFileSync(path.join(root, 'node_modules', rel));
  const font = parseFont(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  // Some GSUB lookups are unsupported by opentype.js; ligatures are not needed here.
  delete font.tables.gsub;
  return font;
}

const F = {
  black: loadFont('@fontsource/syne/files/syne-latin-800-normal.woff'),
  bold: loadFont('@fontsource/syne/files/syne-latin-700-normal.woff'),
  semi: loadFont('@fontsource/syne/files/syne-latin-600-normal.woff'),
  reg: loadFont('@fontsource/syne/files/syne-latin-400-normal.woff'),
  serif: loadFont('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff'),
  italic: loadFont('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff'),
};

/* ------------------------------------------------------------------ helpers */

/** Lay out glyphs manually (advance + kerning + tracking) for predictable output. */
function layout(str, size, font, ls) {
  const glyphs = font.stringToGlyphs(str);
  const scale = size / font.unitsPerEm;
  const positions = [];
  let x = 0;
  glyphs.forEach((glyph, i) => {
    positions.push(x);
    x += (glyph.advanceWidth || 0) * scale;
    const next = glyphs[i + 1];
    if (next) x += (font.getKerningValue(glyph, next) || 0) * scale + ls * size;
  });
  return { glyphs, positions, width: x };
}

const n = (v) => Number.isFinite(v) ? Math.round(v * 10) / 10 : 0;

/** Serialize an opentype path ourselves (toPathData can emit NaN in v2). */
function pathData(p) {
  return p.commands
    .map((c) => {
      if (c.type === 'M' || c.type === 'L') return `${c.type}${n(c.x)} ${n(c.y)}`;
      if (c.type === 'Q') return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
      if (c.type === 'C') return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
      return 'Z';
    })
    .join('');
}

function T(str, { x = 0, y = 0, size = 40, font = F.black, fill = '#000', anchor = 'start', ls = 0, opacity = 1, rotate = 0 }) {
  const { glyphs, positions, width } = layout(str, size, font, ls);
  let sx = x;
  if (anchor === 'middle') sx = x - width / 2;
  if (anchor === 'end') sx = x - width;
  const d = glyphs.map((glyph, i) => pathData(glyph.getPath(sx + positions[i], y, size))).join('');
  const tr = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : '';
  const op = opacity < 1 ? ` opacity="${opacity}"` : '';
  return `<path d="${d}" fill="${fill}"${op}${tr}/>`;
}

function textWidth(str, size, font = F.black, ls = 0) {
  return layout(str, size, font, ls).width;
}

/** Fit a word to a target width. */
function fit(str, width, font = F.black, ls = 0) {
  return (width / textWidth(str, 100, font, ls)) * 100;
}

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const g = (inner, attrs = '') => `<g ${attrs}>${inner}</g>`;

const defs = `
<defs>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="24" stdDeviation="26" flood-color="#000" flood-opacity="0.28"/>
  </filter>
  <filter id="shs" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity="0.22"/>
  </filter>
  <linearGradient id="gloss" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.18" stop-color="#fff" stop-opacity="0.28"/>
    <stop offset="0.32" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.8" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.22"/>
  </linearGradient>
</defs>`;

function svg(w, h, body, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">${defs}${body}</svg>`;
}

function write(dir, name, content) {
  fs.writeFileSync(path.join(dir, name), content);
  process.stdout.write(`wrote ${path.relative(root, path.join(dir, name))} ${(content.length / 1024).toFixed(1)}kb\n`);
}

/** Small "spec" caption used across artworks. */
function caption(x, y, lines, fill, size = 20) {
  return lines.map((l, i) => T(l, { x, y: y + i * size * 1.45, size, font: F.semi, fill, ls: 0.04 })).join('');
}

const P = 1600; // landscape width
const PH = 1100; // landscape height
const V = 1200; // portrait width
const VH = 1500; // portrait height

/* ---------------------------------------------------- 1. Kora — identity */

function koraMark(cx, cy, r, fg, bg) {
  // A coffee bean split by a sine stroke inside a circle.
  return g(
    circle(cx, cy, r, fg) +
      `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.42}" ry="${r * 0.62}" fill="${bg}" transform="rotate(-28 ${cx} ${cy})"/>` +
      `<path d="M${cx - r * 0.12} ${cy - r * 0.6} C ${cx + r * 0.25} ${cy - r * 0.2}, ${cx - r * 0.25} ${cy + r * 0.2}, ${cx + r * 0.12} ${cy + r * 0.6}" stroke="${fg}" stroke-width="${r * 0.09}" fill="none" stroke-linecap="round" transform="rotate(-28 ${cx} ${cy})"/>`,
  );
}

const kora = { cream: '#EFE6D8', ink: '#2B1A12', terra: '#C8553D', sand: '#D9C3A5' };

function koraCover() {
  let b = rect(0, 0, P, PH, kora.terra);
  b += circle(1320, 180, 260, '#B94A33');
  // bag
  b += g(
    `<path d="M240 250 h380 l30 640 h-440z" fill="${kora.ink}"/>` +
      rect(240, 250, 380, 60, '#1E120C') +
      koraMark(430, 520, 86, kora.cream, kora.ink) +
      T('KORA', { x: 430, y: 700, size: 92, fill: kora.cream, anchor: 'middle', ls: 0.06 }) +
      T('Coffee Roasters', { x: 430, y: 750, size: 34, font: F.italic, fill: kora.sand, anchor: 'middle' }) +
      T('ETHIOPIA  /  250G', { x: 430, y: 840, size: 18, font: F.semi, fill: kora.sand, anchor: 'middle', ls: 0.2 }),
    'filter="url(#sh)"',
  );
  // business cards
  b += g(
    rect(720, 470, 520, 300, kora.cream, 'rx="6"') +
      koraMark(800, 550, 40, kora.terra, kora.cream) +
      T('Amara Osei', { x: 760, y: 690, size: 36, font: F.bold, fill: kora.ink }) +
      T('Head Roaster', { x: 760, y: 728, size: 26, font: F.italic, fill: kora.terra }),
    'transform="rotate(-8 980 620)" filter="url(#sh)"',
  );
  b += g(
    rect(860, 640, 520, 300, kora.ink, 'rx="6"') +
      T('KORA', { x: 1120, y: 820, size: 110, fill: kora.cream, anchor: 'middle', ls: 0.08 }),
    'transform="rotate(6 1120 790)" filter="url(#sh)"',
  );
  // cup lid
  b += g(circle(1390, 360, 110, kora.cream) + circle(1390, 360, 78, kora.sand) + koraMark(1390, 360, 46, kora.ink, kora.sand), 'filter="url(#sh)"');
  b += caption(80, 1030, ['KORA COFFEE ROASTERS  —  IDENTITY SYSTEM 2025'], kora.cream, 18);
  return svg(P, PH, b, 'Kora Coffee Roasters brand identity flat-lay');
}

function koraLogoSheet() {
  let b = rect(0, 0, P, PH, kora.cream);
  b += rect(0, 0, 800, PH, kora.ink);
  b += koraMark(400, 470, 190, kora.cream, kora.ink);
  b += T('KORA', { x: 400, y: 820, size: 120, fill: kora.cream, anchor: 'middle', ls: 0.1 });
  b += koraMark(1040, 330, 90, kora.terra, kora.cream);
  b += T('KORA', { x: 1150, y: 360, size: fit('KORA', 360, F.black, 0.06), fill: kora.ink, ls: 0.06 });
  b += T('Slow roasted,', { x: 960, y: 620, size: 96, font: F.italic, fill: kora.ink });
  b += T('fast friends.', { x: 960, y: 715, size: 96, font: F.italic, fill: kora.terra });
  const sw = [kora.ink, kora.terra, kora.sand, '#8C6A4F'];
  sw.forEach((c, i) => {
    b += rect(960 + i * 140, 840, 120, 120, c);
    b += T(c, { x: 960 + i * 140, y: 990, size: 16, font: F.semi, fill: kora.ink });
  });
  return svg(P, PH, b, 'Kora logo and color sheet');
}

function koraBags() {
  let b = rect(0, 0, P, PH, kora.sand);
  b += rect(0, 820, P, 280, '#CBB18F');
  const colors = [kora.ink, kora.terra, '#556B4E', kora.cream];
  const names = ['ETHIOPIA', 'COLOMBIA', 'SUMATRA', 'DECAF'];
  colors.forEach((c, i) => {
    const x = 170 + i * 340;
    const fg = c === kora.cream ? kora.ink : kora.cream;
    b += g(
      `<path d="M${x} 300 h250 l24 560 h-298z" fill="${c}"/>` +
        `<path d="M${x} 300 h250 l24 560 h-298z" fill="url(#gloss)"/>` +
        rect(x, 300, 250, 40, '#00000022') +
        koraMark(x + 125, 470, 58, fg, c) +
        T('KORA', { x: x + 125, y: 600, size: 58, fill: fg, anchor: 'middle', ls: 0.06 }) +
        T(names[i], { x: x + 125, y: 690, size: 20, font: F.semi, fill: fg, anchor: 'middle', ls: 0.2 }),
      'filter="url(#sh)"',
    );
  });
  return svg(P, PH, b, 'Kora coffee bag range');
}

/* -------------------------------------------------- 2. Northvale — logo */

const nv = { forest: '#13291F', sage: '#A9C5A0', paper: '#F1EEE6', moss: '#3D5A45' };

function nvMark(x, y, s, fg) {
  // An N made of two mountain peaks.
  return `<path d="M${x} ${y + s} L${x} ${y} L${x + s * 0.5} ${y + s * 0.62} L${x + s * 0.5} ${y} L${x + s} ${y + s * 0.62} L${x + s} ${y + s} L${x + s * 0.5} ${y + s * 0.38} L${x + s * 0.5} ${y + s} Z" fill="${fg}"/>`;
}

function nvCover() {
  let b = rect(0, 0, V, VH, nv.forest);
  b += circle(600, 640, 420, nv.moss);
  b += nvMark(370, 410, 460, nv.sage);
  b += T('NORTHVALE', { x: 600, y: 1210, size: fit('NORTHVALE', 900, F.black, 0.08), fill: nv.paper, anchor: 'middle', ls: 0.08 });
  b += T('atelier of outdoor goods', { x: 600, y: 1290, size: 48, font: F.italic, fill: nv.sage, anchor: 'middle' });
  b += caption(60, 90, ['LOGO DESIGN', 'EST. 2024'], nv.sage, 20);
  b += T('N/01', { x: 1140, y: 90, size: 20, font: F.semi, fill: nv.sage, anchor: 'end', ls: 0.1 });
  return svg(V, VH, b, 'Northvale monogram logo');
}

function nvConstruction() {
  let b = rect(0, 0, P, PH, nv.paper);
  const grid = [];
  for (let x = 0; x <= P; x += 50) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${PH}"/>`);
  for (let y = 0; y <= PH; y += 50) grid.push(`<line x1="0" y1="${y}" x2="${P}" y2="${y}"/>`);
  b += `<g stroke="#00000012" stroke-width="1">${grid.join('')}</g>`;
  b += nvMark(550, 250, 500, nv.forest);
  b += `<g fill="none" stroke="#E5482A" stroke-width="2">
    <circle cx="800" cy="500" r="250"/><circle cx="800" cy="500" r="354"/>
    <line x1="550" y1="250" x2="1050" y2="750"/><line x1="1050" y1="250" x2="550" y2="750"/>
    <line x1="800" y1="100" x2="800" y2="900"/><line x1="350" y1="560" x2="1250" y2="560"/>
    <rect x="550" y="250" width="500" height="500"/></g>`;
  b += caption(80, 980, ['CONSTRUCTION  /  GOLDEN GRID  /  1 : 1.618'], nv.forest, 20);
  b += T('Grid', { x: 1520, y: 1000, size: 120, font: F.italic, fill: nv.forest, anchor: 'end' });
  return svg(P, PH, b, 'Northvale logo construction grid');
}

function nvVariations() {
  let b = rect(0, 0, P, PH, nv.sage);
  const cells = [
    [nv.forest, nv.paper],
    [nv.paper, nv.forest],
    [nv.moss, nv.sage],
    ['#E5482A', nv.paper],
  ];
  cells.forEach(([bg, fg], i) => {
    const x = 60 + (i % 2) * 760;
    const y = 60 + Math.floor(i / 2) * 500;
    b += rect(x, y, 720, 460, bg);
    if (i === 0 || i === 3) {
      b += nvMark(x + 270, y + 110, 180, fg);
      b += T('NORTHVALE', { x: x + 360, y: y + 380, size: 52, fill: fg, anchor: 'middle', ls: 0.1 });
    } else {
      b += nvMark(x + 80, y + 170, 120, fg);
      b += T('NORTHVALE', { x: x + 240, y: y + 252, size: fit('NORTHVALE', 420, F.black, 0.06), fill: fg, ls: 0.06 });
    }
  });
  return svg(P, PH, b, 'Northvale logo variations');
}

/* ------------------------------------------------- 3. Nocturne — poster */

const noc = { night: '#0B0B2B', violet: '#6B4CFF', pink: '#FF3D7F', paper: '#F4F1EA' };

function nocPoster(w, h, variant = 0) {
  const words = [['NOC', 'TUR', 'NE'], ['AFTER', 'DARK', 'FILM'], ['LATE', 'SHOW', 'S']][variant];
  const bg = [noc.night, noc.violet, noc.pink][variant];
  const fg = [noc.paper, noc.night, noc.night][variant];
  const acc = [noc.pink, noc.paper, noc.paper][variant];
  let b = rect(0, 0, w, h, bg);
  b += circle(w * 0.68, h * 0.3, w * 0.28, acc);
  const longest = words.reduce((a, c) => (textWidth(c, 100) > textWidth(a, 100) ? c : a));
  const size = Math.min(fit('TUR', w * 0.86), fit(longest, w * 0.86));
  words.forEach((wd, i) => {
    b += T(wd, { x: w * 0.07, y: h * 0.42 + i * size * 0.78, size, fill: fg });
  });
  b += T('Nocturne Film Festival', { x: w * 0.07, y: h * 0.12, size: w * 0.055, font: F.italic, fill: fg });
  b += caption(w * 0.07, h * 0.93, ['12 — 18 OCTOBER 2025', 'TWELVE NIGHTS / FORTY FILMS'], fg, w * 0.018);
  b += T('N°' + String(variant + 1).padStart(2, '0'), { x: w * 0.93, y: h * 0.12, size: w * 0.035, font: F.semi, fill: fg, anchor: 'end' });
  return b;
}

function nocCover() {
  return svg(V, VH, nocPoster(V, VH, 0), 'Nocturne Film Festival poster');
}

function nocSeries() {
  let b = rect(0, 0, P, PH, '#1A1A1A');
  [0, 1, 2].forEach((v) => {
    const w = 420;
    const h = 525;
    const x = 110 + v * 480;
    b += g(nocPoster(w, h, v), `transform="translate(${x} ${(PH - h) / 2})" filter="url(#sh)"`);
  });
  b += caption(110, 1020, ['POSTER SERIES  /  RISOGRAPH PRINT  /  A2'], '#888', 18);
  return svg(P, PH, b, 'Nocturne poster series');
}

function nocWall() {
  let b = rect(0, 0, V, VH, '#CFC8BC');
  b += rect(0, 1160, V, 340, '#A89F92');
  b += g(rect(-12, -12, 744, 954, '#111') + nocPoster(720, 930, 0), 'transform="translate(240 150)" filter="url(#sh)"');
  b += `<path d="M0 1160 h1200" stroke="#00000030" stroke-width="3"/>`;
  return svg(V, VH, b, 'Nocturne poster framed on wall');
}

/* ------------------------------------------- 4. Verdance — packaging */

const vd = { blush: '#F3D9CF', olive: '#6E7B3A', cream: '#FBF5EC', clay: '#C9876E', ink: '#2A2A22' };

function vdBottle(x, y, w, h, body, label, name) {
  const cap = rect(x + w * 0.3, y - h * 0.16, w * 0.4, h * 0.16, vd.ink, 'rx="6"');
  return g(
    cap +
      rect(x, y, w, h, body, `rx="${w * 0.16}"`) +
      rect(x, y, w, h, 'url(#gloss)', `rx="${w * 0.16}"`) +
      rect(x + w * 0.1, y + h * 0.32, w * 0.8, h * 0.44, label, 'rx="4"') +
      T('VERDANCE', { x: x + w / 2, y: y + h * 0.46, size: fit('VERDANCE', w * 0.68, F.black, 0.1), fill: vd.ink, anchor: 'middle', ls: 0.1 }) +
      T(name, { x: x + w / 2, y: y + h * 0.6, size: w * 0.15, font: F.italic, fill: vd.olive, anchor: 'middle' }) +
      T('50 ML', { x: x + w / 2, y: y + h * 0.71, size: w * 0.06, font: F.semi, fill: vd.ink, anchor: 'middle', ls: 0.2 }),
    'filter="url(#sh)"',
  );
}

function vdJar(x, y, w, h, body) {
  return g(
    rect(x - 8, y - h * 0.3, w + 16, h * 0.32, vd.ink, 'rx="10"') +
      rect(x, y, w, h, body, 'rx="18"') +
      rect(x, y, w, h, 'url(#gloss)', 'rx="18"') +
      T('VERDANCE', { x: x + w / 2, y: y + h * 0.48, size: fit('VERDANCE', w * 0.74, F.black, 0.1), fill: vd.ink, anchor: 'middle', ls: 0.1 }) +
      T('Night Balm', { x: x + w / 2, y: y + h * 0.7, size: w * 0.13, font: F.italic, fill: vd.ink, anchor: 'middle' }),
    'filter="url(#sh)"',
  );
}

function vdCover() {
  let b = rect(0, 0, P, PH, vd.blush);
  b += rect(0, 780, P, 320, '#E9C6B8');
  b += `<path d="M1240 0 C 1100 300, 1500 500, 1350 1100 L1600 1100 L1600 0Z" fill="${vd.olive}" opacity="0.9"/>`;
  b += vdBottle(300, 300, 220, 520, vd.olive, vd.cream, 'Serum');
  b += vdBottle(600, 420, 180, 400, vd.cream, vd.blush, 'Tonic');
  b += vdJar(860, 620, 280, 200, vd.clay);
  b += caption(80, 1040, ['VERDANCE BOTANICAL SKINCARE  —  PACKAGING 2024'], vd.ink, 18);
  return svg(P, PH, b, 'Verdance skincare packaging');
}

function vdBox() {
  let b = rect(0, 0, V, VH, vd.olive);
  // box with front + side face
  b += g(
    `<path d="M300 380 L780 380 L900 300 L420 300Z" fill="#E7DCCB"/>` +
      `<path d="M780 380 L900 300 L900 1160 L780 1240Z" fill="#D9CBB6"/>` +
      rect(300, 380, 480, 860, vd.cream) +
      T('VERDANCE', { x: 540, y: 520, size: fit('VERDANCE', 400, F.black, 0.14), fill: vd.ink, anchor: 'middle', ls: 0.14 }) +
      circle(540, 760, 150, vd.blush) +
      `<path d="M540 640 C 610 700, 610 820, 540 880 C 470 820, 470 700, 540 640Z" fill="${vd.olive}"/>` +
      `<path d="M540 660 V 880" stroke="${vd.cream}" stroke-width="5"/>` +
      T('Botanical', { x: 540, y: 1030, size: 64, font: F.italic, fill: vd.ink, anchor: 'middle' }) +
      T('Face Oil', { x: 540, y: 1100, size: 64, font: F.italic, fill: vd.clay, anchor: 'middle' }),
    'filter="url(#sh)"',
  );
  return svg(V, VH, b, 'Verdance box packaging');
}

/* --------------------------------------------- 5. Kinetic — social */

const kn = { lime: '#D7FF3A', black: '#0D0D0D', white: '#F5F5F0', grey: '#2A2A2A' };

function knTile(x, y, s, i) {
  const variants = [
    () => rect(x, y, s, s, kn.lime) + T('MOVE', { x: x + s * 0.08, y: y + s * 0.62, size: fit('MOVE', s * 0.84), fill: kn.black }),
    () => rect(x, y, s, s, kn.black) + circle(x + s / 2, y + s / 2, s * 0.34, kn.lime) + T('06:00', { x: x + s / 2, y: y + s * 0.55, size: fit('06:00', s * 0.5), fill: kn.black, anchor: 'middle' }),
    () => rect(x, y, s, s, kn.white) + T('No', { x: x + s * 0.08, y: y + s * 0.4, size: s * 0.28, font: F.italic, fill: kn.black }) + T('excuses.', { x: x + s * 0.08, y: y + s * 0.68, size: fit('excuses.', s * 0.84), fill: kn.black }),
    () => rect(x, y, s, s, kn.grey) + `<path d="M${x} ${y + s} L${x + s * 0.55} ${y + s * 0.2} L${x + s} ${y + s}Z" fill="${kn.lime}"/>` + T('+12%', { x: x + s * 0.08, y: y + s * 0.18, size: s * 0.12, fill: kn.white }),
    () => rect(x, y, s, s, kn.lime) + T('KINETIC', { x: x + s / 2, y: y + s * 0.54, size: fit('KINETIC', s * 0.8), fill: kn.black, anchor: 'middle' }),
    () => rect(x, y, s, s, kn.black) + [0, 1, 2, 3].map((k) => rect(x + s * 0.12, y + s * (0.2 + k * 0.17), s * (0.3 + k * 0.15), s * 0.1, kn.lime)).join(''),
  ];
  return variants[i % variants.length]();
}

function knCover() {
  let b = rect(0, 0, V, VH, kn.grey);
  b += T('KINETIC', { x: 600, y: 330, size: fit('KINETIC', 1300), fill: '#353535', anchor: 'middle' });
  // phone
  const px = 330;
  const py = 180;
  b += g(
    rect(px, py, 540, 1120, kn.black, 'rx="70"') +
      rect(px + 22, py + 22, 496, 1076, kn.white, 'rx="52"') +
      rect(px + 200, py + 40, 140, 30, kn.black, 'rx="15"') +
      circle(px + 70, py + 130, 26, kn.lime) +
      T('kinetic.club', { x: px + 110, y: py + 140, size: 26, font: F.bold, fill: kn.black }) +
      knTile(px + 22, py + 190, 496, 0) +
      T('Monday reset: 20 min full-body circuit.', { x: px + 50, y: py + 750, size: 22, font: F.semi, fill: kn.black }) +
      knTile(px + 22, py + 790, 245, 1) +
      knTile(px + 273, py + 790, 245, 2),
    'filter="url(#sh)"',
  );
  b += g(rect(80, 1060, 260, 120, kn.lime, 'rx="60"') + T('+48K', { x: 210, y: 1138, size: 52, fill: kn.black, anchor: 'middle' }), 'filter="url(#shs)" transform="rotate(-8 210 1120)"');
  return svg(V, VH, b, 'Kinetic Club social media post on phone');
}

function knGrid() {
  let b = rect(0, 0, P, PH, kn.white);
  const s = 300;
  for (let i = 0; i < 9; i += 1) {
    const x = 330 + (i % 3) * (s + 14);
    const y = 76 + Math.floor(i / 3) * (s + 14);
    b += knTile(x, y, s, i);
  }
  return svg(P, PH, b, 'Kinetic Club social grid');
}

/* ------------------------------------------------- 6. Fennel — UI */

const fn = { cobalt: '#2B45FF', mint: '#BFF2D6', white: '#FFFFFF', ink: '#10132B', soft: '#EEF0FF' };

function fnChart(x, y, w, h, color) {
  const pts = [0.7, 0.62, 0.66, 0.48, 0.52, 0.35, 0.4, 0.22, 0.28, 0.12];
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x + (i / (pts.length - 1)) * w} ${y + p * h}`).join(' ');
  return `<path d="${d} L${x + w} ${y + h} L${x} ${y + h}Z" fill="${color}" opacity="0.15"/><path d="${d}" stroke="${color}" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
}

function fnCover() {
  let b = rect(0, 0, P, PH, fn.cobalt);
  b += circle(1400, 950, 380, '#3A52FF');
  b += g(
    rect(140, 150, 1320, 800, fn.white, 'rx="24"') +
      rect(140, 150, 260, 800, fn.soft, 'rx="24"') +
      rect(380, 150, 20, 800, fn.soft) +
      T('fennel', { x: 190, y: 240, size: 48, fill: fn.ink }) +
      ['Overview', 'Cards', 'Savings', 'Insights'].map((l, i) => (i === 0 ? rect(170, 300, 200, 56, fn.cobalt, 'rx="12"') : '') + T(l, { x: 200, y: 338 + i * 80, size: 24, font: F.semi, fill: i === 0 ? fn.white : fn.ink })).join('') +
      T('Good morning, Lena', { x: 460, y: 240, size: 44, font: F.bold, fill: fn.ink }) +
      rect(460, 290, 440, 220, fn.ink, 'rx="20"') +
      T('Balance', { x: 500, y: 350, size: 22, font: F.semi, fill: fn.mint }) +
      T('$24,860', { x: 500, y: 440, size: fit('$24,860', 360), fill: fn.white }) +
      rect(930, 290, 480, 220, fn.mint, 'rx="20"') +
      T('Saved this month', { x: 970, y: 350, size: 22, font: F.semi, fill: fn.ink }) +
      T('+ $1,240', { x: 970, y: 440, size: fit('+ $1,240', 390), fill: fn.ink }) +
      rect(460, 550, 950, 360, fn.soft, 'rx="20"') +
      fnChart(500, 600, 870, 270, fn.cobalt),
    'filter="url(#sh)"',
  );
  return svg(P, PH, b, 'Fennel finance dashboard UI');
}

function fnPhones() {
  let b = rect(0, 0, P, PH, fn.mint);
  const screens = [
    (x, y) => T('$24,860', { x: x + 40, y: y + 240, size: fit('$24,860', 270), fill: fn.white }) + fnChart(x + 30, y + 320, 300, 200, fn.mint),
    (x, y) => circle(x + 180, y + 330, 130, 'none', `stroke="${fn.cobalt}" stroke-width="34" stroke-dasharray="560 900"`) + T('72%', { x: x + 180, y: y + 350, size: 56, fill: fn.ink, anchor: 'middle' }),
    (x, y) => [0, 1, 2, 3].map((k) => rect(x + 30, y + 160 + k * 120, 300, 96, fn.soft, 'rx="16"') + circle(x + 80, y + 208 + k * 120, 24, fn.cobalt)).join(''),
  ];
  [0, 1, 2].forEach((i) => {
    const x = 220 + i * 420;
    const y = i === 1 ? 140 : 220;
    const dark = i === 0;
    b += g(
      rect(x, y, 360, 740, fn.ink, 'rx="48"') + rect(x + 14, y + 14, 332, 712, dark ? fn.cobalt : fn.white, 'rx="38"') + T('fennel', { x: x + 40, y: y + 100, size: 30, fill: dark ? fn.white : fn.ink }) + screens[i](x, y),
      'filter="url(#sh)"',
    );
  });
  return svg(P, PH, b, 'Fennel mobile app screens');
}

/* -------------------------------------------- 7. Solenne — campaign */

const sl = { sun: '#FFC93C', ocean: '#1E5BFF', coral: '#FF6B4A', sand: '#FFF3DC', ink: '#13213F' };

function slArt(w, h) {
  let b = rect(0, 0, w, h, sl.ocean);
  b += circle(w * 0.72, h * 0.38, h * 0.26, sl.sun);
  b += `<path d="M0 ${h * 0.68} Q ${w * 0.25} ${h * 0.6} ${w * 0.5} ${h * 0.68} T ${w} ${h * 0.68} V ${h} H 0Z" fill="${sl.coral}"/>`;
  b += `<path d="M0 ${h * 0.8} Q ${w * 0.25} ${h * 0.72} ${w * 0.5} ${h * 0.8} T ${w} ${h * 0.8} V ${h} H 0Z" fill="${sl.sand}"/>`;
  b += T('Hello,', { x: w * 0.06, y: h * 0.3, size: h * 0.16, font: F.italic, fill: sl.sand });
  b += T('SUMMER', { x: w * 0.06, y: h * 0.52, size: fit('SUMMER', w * 0.6), fill: sl.sand });
  return b;
}

function slCover() {
  let b = rect(0, 0, P, PH, '#BFD7F0');
  b += rect(0, 860, P, 240, '#8FA9BF');
  b += rect(770, 640, 60, 240, '#4C5866');
  b += g(rect(-14, -14, 1228, 588, '#2B3440') + g(slArt(1200, 560), ''), 'transform="translate(200 110)" filter="url(#sh)"');
  b += T('SOLENNE', { x: 1360, y: 630, size: 34, fill: sl.ink, anchor: 'end', ls: 0.2 });
  b += caption(80, 1040, ['SOLENNE  —  SUMMER CAMPAIGN  /  OUT-OF-HOME 48 SHEET'], sl.ink, 18);
  return svg(P, PH, b, 'Solenne summer billboard campaign');
}

function slCollateral() {
  let b = rect(0, 0, V, VH, sl.sun);
  // flyer
  b += g(g(slArt(500, 700)) + T('SOLENNE', { x: 30, y: 670, size: 30, fill: sl.ink, ls: 0.2 }), 'transform="translate(120 220) rotate(-6 250 350)" filter="url(#sh)"');
  // tote bag
  b += g(
    `<path d="M700 520 C 700 360, 940 360, 940 520" stroke="${sl.ink}" stroke-width="18" fill="none"/>` +
      rect(620, 520, 400, 520, sl.sand) +
      circle(820, 720, 110, sl.coral) +
      T('Hello,', { x: 820, y: 880, size: 70, font: F.italic, fill: sl.ink, anchor: 'middle' }) +
      T('SUMMER', { x: 820, y: 960, size: fit('SUMMER', 340), fill: sl.ocean, anchor: 'middle' }),
    'filter="url(#sh)"',
  );
  b += caption(120, 1400, ['FLYERS  /  TOTES  /  IN-STORE'], sl.ink, 20);
  return svg(V, VH, b, 'Solenne campaign collateral');
}

/* ------------------------------------------- 8. Wild Hours — illustration */

const wh = { plum: '#3B1F47', dusk: '#7A3B5E', orange: '#F0743E', peach: '#FBC9A6', cream: '#FFF1E2', teal: '#1F4F55' };

function hills(w, h, layers) {
  return layers
    .map(([yRatio, amp, color, phase]) => {
      const y = h * yRatio;
      const pts = [];
      for (let i = 0; i <= 8; i += 1) {
        const x = (i / 8) * w;
        pts.push(`${x} ${y + Math.sin(i * 0.9 + phase) * amp}`);
      }
      return `<path d="M0 ${h} L${pts.join(' L')} L${w} ${h}Z" fill="${color}" stroke="${color}" stroke-linejoin="round" stroke-width="40"/>`;
    })
    .join('');
}

function bird(x, y, s, c) {
  return `<path d="M${x - s} ${y} q ${s / 2} -${s / 2} ${s} 0 q ${s / 2} -${s / 2} ${s} 0" stroke="${c}" stroke-width="${s / 6}" fill="none" stroke-linecap="round"/>`;
}

function whCover() {
  let b = rect(0, 0, V, VH, wh.peach);
  b += circle(600, 560, 230, wh.orange);
  b += circle(600, 560, 300, 'none', `stroke="${wh.orange}" stroke-width="3" opacity="0.6"`);
  b += hills(V, VH, [
    [0.55, 40, wh.dusk, 0],
    [0.66, 50, wh.plum, 2],
    [0.78, 36, wh.teal, 4],
    [0.9, 26, '#14363A', 1],
  ]);
  b += bird(760, 230, 30, wh.plum) + bird(840, 190, 22, wh.plum) + bird(980, 260, 26, wh.plum);
  b += T('Wild', { x: 80, y: 220, size: 180, font: F.italic, fill: wh.plum });
  b += T('HOURS', { x: 80, y: 330, size: 110, fill: wh.plum, ls: 0.04 });
  return svg(V, VH, b, 'Wild Hours illustrated landscape');
}

function whNight() {
  let b = rect(0, 0, P, PH, '#1B1030');
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 137.5) % P;
    const y = (i * 71.3) % (PH * 0.55);
    b += circle(x.toFixed(0), y.toFixed(0), (i % 3) + 1.5, wh.cream, 'opacity="0.8"');
  }
  b += circle(1220, 240, 110, wh.cream);
  b += circle(1260, 220, 100, '#1B1030');
  b += hills(P, PH, [
    [0.58, 50, '#3B1F47', 1],
    [0.7, 40, '#2A1838', 3],
    [0.84, 30, '#160C22', 0.5],
  ]);
  // little house with glowing window
  b += `<path d="M640 760 l90 -80 l90 80 v120 h-180z" fill="#0F0818"/>` + rect(705, 790, 50, 50, wh.orange);
  b += T('Night Walk  —  plate 04', { x: 80, y: 1040, size: 22, font: F.semi, fill: wh.peach, ls: 0.06 });
  return svg(P, PH, b, 'Wild Hours night illustration');
}

function whSpots() {
  let b = rect(0, 0, P, PH, wh.cream);
  const items = [
    [300, wh.orange, wh.plum],
    [800, wh.teal, wh.peach],
    [1300, wh.dusk, wh.orange],
  ];
  items.forEach(([cx, c1, c2], i) => {
    b += circle(cx, 480, 220, c1);
    if (i === 0) b += `<path d="M${cx - 120} 600 C ${cx - 100} 380, ${cx + 100} 380, ${cx + 120} 600Z" fill="${c2}"/>` + circle(cx, 380, 60, c2);
    if (i === 1) b += `<path d="M${cx} 280 C ${cx + 160} 380, ${cx + 120} 600, ${cx} 660 C ${cx - 120} 600, ${cx - 160} 380, ${cx} 280Z" fill="${c2}"/>` + `<path d="M${cx} 300 V 660" stroke="${c1}" stroke-width="8"/>`;
    if (i === 2) b += `<path d="M${cx - 160} 560 h320 l-40 120 h-240z" fill="${c2}"/>` + `<path d="M${cx} 560 V 300 l120 140 z" fill="${wh.cream}"/>`;
    b += T(['Fox', 'Leaf', 'Voyage'][i], { x: cx, y: 830, size: 64, font: F.italic, fill: wh.plum, anchor: 'middle' });
  });
  return svg(P, PH, b, 'Wild Hours spot illustrations');
}

/* ------------------------------------------- 9. Mono Type Week — Swiss */

const mt = { paper: '#EDEAE3', black: '#111111', red: '#E5321B' };

function mtPoster(w, h, v = 0) {
  let b = rect(0, 0, w, h, v === 1 ? mt.black : mt.paper);
  const fg = v === 1 ? mt.paper : mt.black;
  const big = ['Aa', 'Rr', 'Gg'][v];
  b += T(big, { x: w * 0.05, y: h * 0.62, size: fit(big, w * 0.88, F.black), fill: fg });
  b += rect(w * 0.06, h * 0.68, w * 0.88, h * 0.006, mt.red);
  b += T('MONO', { x: w * 0.06, y: h * 0.11, size: w * 0.09, fill: fg });
  b += T('TYPE WEEK', { x: w * 0.06, y: h * 0.19, size: w * 0.09, fill: mt.red });
  b += T('a week of letters,', { x: w * 0.06, y: h * 0.78, size: w * 0.06, font: F.italic, fill: fg });
  b += T('grids & ink', { x: w * 0.06, y: h * 0.84, size: w * 0.06, font: F.italic, fill: fg });
  b += caption(w * 0.6, h * 0.78, ['03—09.04.2023', 'TALKS / WORKSHOPS', 'PRINT FAIR'], fg, w * 0.022);
  b += circle(w * 0.88, h * 0.12, w * 0.05, mt.red);
  return b;
}

function mtCover() {
  return svg(V, VH, mtPoster(V, VH, 0), 'Mono Type Week poster');
}

function mtSeries() {
  let b = rect(0, 0, P, PH, '#D9D5CC');
  [0, 1, 2].forEach((v) => {
    b += g(mtPoster(420, 525, v), `transform="translate(${110 + v * 480} 250)" filter="url(#sh)"`);
  });
  return svg(P, PH, b, 'Mono Type Week poster series');
}

/* ------------------------------------------- 10. Hopline — cans */

const hp = { colors: ['#FF5C39', '#2E7D5B', '#F2C230', '#5B4BDB'], ink: '#141414', cream: '#F6EFE2' };

function can(x, y, w, h, color, name) {
  return g(
    rect(x, y, w, h, color, `rx="${w * 0.08}"`) +
      rect(x, y, w, h, 'url(#gloss)', `rx="${w * 0.08}"`) +
      rect(x + w * 0.06, y - h * 0.03, w * 0.88, h * 0.05, '#BDBDBD', 'rx="6"') +
      rect(x, y + h * 0.2, w, h * 0.42, hp.cream) +
      T('HOP', { x: x + w / 2, y: y + h * 0.37, size: fit('LINE', w * 0.8), fill: hp.ink, anchor: 'middle' }) +
      T('LINE', { x: x + w / 2, y: y + h * 0.55, size: fit('LINE', w * 0.8), fill: color, anchor: 'middle' }) +
      T(name, { x: x + w / 2, y: y + h * 0.78, size: w * 0.13, font: F.italic, fill: hp.cream, anchor: 'middle' }) +
      T('ABV 5.2%', { x: x + w / 2, y: y + h * 0.88, size: w * 0.06, font: F.semi, fill: hp.cream, anchor: 'middle', ls: 0.2 }),
    'filter="url(#sh)"',
  );
}

function hpCover() {
  let b = rect(0, 0, P, PH, hp.ink);
  b += T('HOPLINE', { x: 800, y: 420, size: fit('HOPLINE', 1500), fill: '#1F1F1F', anchor: 'middle' });
  const names = ['Pale Ale', 'Lager', 'Hazy IPA', 'Stout'];
  hp.colors.forEach((c, i) => {
    b += can(200 + i * 310, 300 + (i % 2) * 40, 250, 520, c, names[i]);
  });
  b += caption(80, 1040, ['HOPLINE BREWING CO.  —  CAN SYSTEM 2023'], '#9A9A9A', 18);
  return svg(P, PH, b, 'Hopline craft beer cans');
}

function hpPattern() {
  let b = rect(0, 0, V, VH, hp.colors[2]);
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      const x = c * 220 + (r % 2) * 110 - 40;
      const y = r * 200 + 40;
      b += `<path d="M${x} ${y + 60} q 50 -80 100 0 q -50 80 -100 0z" fill="${hp.colors[(r + c) % 4 === 2 ? 0 : (r + c) % 4]}" opacity="0.9"/>`;
    }
  }
  b += g(can(420, 420, 360, 760, hp.colors[0], 'Pale Ale'), '');
  return svg(V, VH, b, 'Hopline pattern and can');
}

/* ------------------------------------------- portrait (about) */

function portrait() {
  const W = 1000;
  const H = 1250;
  let b = rect(0, 0, W, H, '#E4DED3');
  b += circle(640, 430, 300, '#FF4A1C');
  // shoulders / jacket
  b += `<path d="M120 1250 C 140 960, 300 860, 500 860 C 700 860, 860 960, 880 1250Z" fill="#141414"/>`;
  b += `<path d="M430 860 L500 1010 L570 860Z" fill="#F3EEE6"/>`;
  // neck
  b += `<path d="M445 700 h110 v170 c -30 30 -80 30 -110 0z" fill="#B97C5A"/>`;
  // head
  b += `<ellipse cx="500" cy="560" rx="165" ry="205" fill="#C98B66"/>`;
  // hair
  b += `<path d="M320 560 C 300 330, 430 280, 520 290 C 650 300, 720 380, 690 520 C 650 450, 560 420, 470 430 C 400 440, 350 500, 345 600Z" fill="#141414"/>`;
  b += `<path d="M640 360 C 760 420, 760 640, 690 760 C 680 640, 680 520, 640 360Z" fill="#141414"/>`;
  // glasses
  b += `<g fill="none" stroke="#141414" stroke-width="10"><circle cx="440" cy="580" r="52"/><circle cx="575" cy="580" r="52"/><path d="M492 580 h31"/></g>`;
  // mouth
  b += `<path d="M465 680 q 40 26 80 0" stroke="#7A3F2B" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  // pencil behind ear
  b += `<g transform="rotate(-35 690 520)"><rect x="600" y="505" width="200" height="24" fill="#FFC93C"/><path d="M800 505 l40 12 l-40 12z" fill="#C98B66"/></g>`;
  b += T('G.', { x: 70, y: 170, size: 120, font: F.italic, fill: '#141414' });
  return svg(W, H, b, 'Illustrated portrait of Giyafrin');
}

/* ------------------------------------------------------------- write */

const work = {
  'kora-cover.svg': koraCover,
  'kora-logo.svg': koraLogoSheet,
  'kora-bags.svg': koraBags,
  'northvale-cover.svg': nvCover,
  'northvale-grid.svg': nvConstruction,
  'northvale-variations.svg': nvVariations,
  'nocturne-cover.svg': nocCover,
  'nocturne-series.svg': nocSeries,
  'nocturne-wall.svg': nocWall,
  'verdance-cover.svg': vdCover,
  'verdance-box.svg': vdBox,
  'kinetic-cover.svg': knCover,
  'kinetic-grid.svg': knGrid,
  'fennel-cover.svg': fnCover,
  'fennel-phones.svg': fnPhones,
  'solenne-cover.svg': slCover,
  'solenne-collateral.svg': slCollateral,
  'wild-hours-cover.svg': whCover,
  'wild-hours-night.svg': whNight,
  'wild-hours-spots.svg': whSpots,
  'mono-type-cover.svg': mtCover,
  'mono-type-series.svg': mtSeries,
  'hopline-cover.svg': hpCover,
  'hopline-pattern.svg': hpPattern,
};

for (const [name, fnc] of Object.entries(work)) write(outWork, name, fnc());
write(outImages, 'portrait.svg', portrait());
