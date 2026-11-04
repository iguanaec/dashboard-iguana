// Genera tres SVG a partir de icons.js y tokens.json:
//   iguana-design-system.svg  hoja completa (color, iconos, tipografía, forma, componentes)
//   iguana-iconos.svg         solo la iconografía, en grande
//   iguana-sprite.svg         los iconos como <symbol> reutilizables (id="i-nombre")
// Uso: node design-system/build-svg.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8')).tokens;
const VERSION = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8')).version;
const v = (group, key) => T[group][key].value;

/* ---------- Iconos: se leen de icons.js (única fuente) ---------- */
const ctx = { window: {}, document: { body: null, addEventListener() {}, getElementById() { return null; } } };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(here, 'icons.js'), 'utf8'), ctx);
const spriteSource = ctx.window.IG_ICONS.sprite();
const ICONS = [...spriteSource.matchAll(/<symbol id="i-([\w-]+)" viewBox="0 0 24 24">(.*?)<\/symbol>/g)].map((m) => ({ name: m[1], body: m[2] }));

const INK = v('gray', '900');
const LIME = v('green', '400');
const DEEP = v('green', '900');

/** Un icono con colores concretos (los SVG sueltos no heredan variables CSS). */
function icon(name, x, y, size, { ink = INK, tint = LIME } = {}) {
  const body = ICONS.find((i) => i.name === name).body
    .replaceAll('var(--ig-icon-tint,#A8FF6C)', tint)
    .replaceAll('currentColor', ink);
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
}

/* ---------- Utilidades de dibujo ---------- */
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const text = (x, y, content, { size = 16, weight = 500, fill = INK, anchor = 'start', mono = false, spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${mono ? 'mono' : 'sans'}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${spacing ? ` letter-spacing="${spacing}"` : ''}>${esc(content)}</text>`;
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const onColor = (hex) => (lum(hex) > 0.35 ? INK : '#FFFFFF');
const star = (cx, cy, r, fill, opacity = 1) => {
  const p = [[0, -1], [0.24, -0.24], [1, 0], [0.24, 0.24], [0, 1], [-0.24, 0.24], [-1, 0], [-0.24, -0.24]].map(([a, b]) => `${(cx + a * r).toFixed(1)},${(cy + b * r).toFixed(1)}`).join(' ');
  return `<polygon points="${p}" fill="${fill}" opacity="${opacity}" stroke="${fill}" stroke-width="${r * 0.06}" stroke-linejoin="round"/>`;
};

const DEFS = `<defs>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;500;700&amp;display=swap');
    text { font-variant-numeric: tabular-nums; }
    [font-family="sans"] { font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif; }
    [font-family="mono"] { font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace; }
  </style>
  <filter id="sh1" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="${DEEP}" flood-opacity=".08"/></filter>
  <filter id="sh2" x="-25%" y="-25%" width="150%" height="190%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="${DEEP}" flood-opacity=".12"/></filter>
  <filter id="sh3" x="-40%" y="-40%" width="180%" height="240%"><feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="${DEEP}" flood-opacity=".2"/></filter>
  <filter id="shLime" x="-20%" y="-30%" width="140%" height="190%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="${v('green', '600')}" flood-opacity=".32"/></filter>
</defs>`;

const W = 1600;
const M = 64;
const CW = W - M * 2;
const BG = v('gray', '50');

/* ---------- Secciones ---------- */
function heading(y, eyebrow, title, lead) {
  let out = text(M, y, eyebrow.toUpperCase(), { size: 13, mono: true, weight: 500, fill: v('gray', '500'), spacing: 1.5 });
  out += text(M, y + 44, title, { size: 38, weight: 800, spacing: -1.2 });
  if (lead) out += text(M, y + 78, lead, { size: 17, weight: 400, fill: v('gray', '600') });
  return { svg: out, next: y + (lead ? 112 : 84) };
}

function hero(y) {
  const h = 280;
  let s = rect(M, y, CW, h, 48, DEEP);
  s += `<clipPath id="heroClip"><rect x="${M}" y="${y}" width="${CW}" height="${h}" rx="48"/></clipPath><g clip-path="url(#heroClip)">${star(W - M - 170, y + 90, 170, LIME, 0.12)}</g>`;
  s += text(M + 56, y + 78, `IGUANA DESIGN SYSTEM · V${VERSION}`, { size: 15, mono: true, weight: 500, fill: LIME, spacing: 2 });
  s += text(M + 56, y + 150, 'Claro, suave y', { size: 64, weight: 800, fill: '#FFFFFF', spacing: -2.4 });
  s += `<text x="${M + 56}" y="${y + 218}" font-family="sans" font-size="64" font-weight="800" letter-spacing="-2.4" fill="#FFFFFF"><tspan fill="${LIME}">sin líneas rectas</tspan>.</text>`;
  s += text(M + 56, y + 254, 'Verde lima #A8FF6C, tinta oscura, tarjetas muy redondeadas y colores que la gente ya entiende.', { size: 17, weight: 400, fill: 'rgba(255,255,255,.82)' });
  return { svg: s, next: y + h + 72 };
}

/** Iconografía: la sección principal. */
function iconography(y, { cols = 8, cell = 170, title = true } = {}) {
  let s = '';
  let cur = y;
  if (title) {
    const h = heading(cur, 'Iconografía', `${ICONS.length} iconos con mancha de color`, 'Trazo de 2 px con puntas redondeadas y una mancha lima desplazada detrás, como un sticker. Formas propias del negocio: toldo, burbuja con ojos, calendario de puntos.');
    s += h.svg; cur = h.next;
  }
  const gap = (CW - cols * cell) / (cols - 1);
  ICONS.forEach((ic, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = M + col * (cell + gap), yy = cur + row * (cell + gap);
    s += rect(x, yy, cell, cell, 32, '#FFFFFF', 'filter="url(#sh1)"');
    s += icon(ic.name, x + cell / 2 - 36, yy + 28, 72);
    s += text(x + cell / 2, yy + cell - 24, ic.name, { size: 13, mono: true, anchor: 'middle', fill: v('gray', '600') });
  });
  const rows = Math.ceil(ICONS.length / cols);
  cur += rows * (cell + gap) + 24;

  // Tamaños
  s += text(M, cur + 8, 'TAMAÑOS', { size: 13, mono: true, fill: v('gray', '500'), spacing: 1.5 });
  const sizes = [18, 22, 28, 40, 56];
  const strip = cur + 28;
  s += rect(M, strip, 700, 128, 32, '#FFFFFF', 'filter="url(#sh1)"');
  let px = M + 36;
  sizes.forEach((size) => {
    s += icon('calendar', px, strip + 64 - size / 2, size);
    s += text(px + size / 2, strip + 112, `${size}`, { size: 11, mono: true, anchor: 'middle', fill: v('gray', '500') });
    px += size + 56;
  });

  // Contextos
  const ctxs = [
    { label: 'Sobre blanco', bg: '#FFFFFF', ink: INK, tint: LIME },
    { label: 'Sobre lima', bg: LIME, ink: INK, tint: 'rgba(23,51,11,.2)' },
    { label: 'Sobre oscuro', bg: DEEP, ink: '#FFFFFF', tint: LIME },
    { label: 'Sobre tono', bg: v('gray', '100'), ink: INK, tint: LIME },
  ];
  const cx0 = M + 740, cw = (CW - 740 - 3 * 16) / 4;
  s += text(cx0, cur + 8, 'CONTEXTOS', { size: 13, mono: true, fill: v('gray', '500'), spacing: 1.5 });
  ctxs.forEach((c, i) => {
    const x = cx0 + i * (cw + 16);
    s += rect(x, strip, cw, 128, 32, c.bg, c.bg === '#FFFFFF' ? 'filter="url(#sh1)"' : '');
    ['home', 'chat', 'wallet'].forEach((n, j) => { s += icon(n, x + 20 + j * 44, strip + 30, 32, { ink: c.ink, tint: c.tint }); });
    s += text(x + 20, strip + 104, c.label, { size: 13, weight: 600, fill: c.ink === '#FFFFFF' ? 'rgba(255,255,255,.85)' : v('gray', '600') });
  });
  cur = strip + 128 + 72;
  return { svg: s, next: cur };
}

function colors(y) {
  const h = heading(y, 'Color', 'Verde lima, neutros "mist" y semánticos', 'El 400 (#A8FF6C) es el color principal. 600 y 700 sirven para texto e iconos sobre blanco; 900 es la superficie oscura.');
  let s = h.svg;
  let cur = h.next;
  const row = (label, group, keys, perRow, labelPrefix) => {
    s += text(M, cur + 4, label, { size: 15, weight: 700 });
    cur += 20;
    const gap = 12, sw = (CW - (perRow - 1) * gap) / perRow;
    keys.forEach((k, i) => {
      const col = i % perRow, r = Math.floor(i / perRow);
      const x = M + col * (sw + gap), yy = cur + r * 108;
      const hex = v(group, k);
      s += rect(x, yy, sw, 92, 22, hex, `stroke="rgba(21,27,18,.08)" stroke-width="1"`);
      s += text(x + 14, yy + 34, k, { size: 15, weight: 800, fill: onColor(hex) });
      s += text(x + 14, yy + 72, hex, { size: 12, mono: true, fill: onColor(hex) });
      if (group === 'green' && k === '400') s += text(x + sw - 14, yy + 34, 'PRINCIPAL', { size: 10, mono: true, weight: 700, anchor: 'end', fill: INK, spacing: 1 });
    });
    cur += Math.ceil(keys.length / perRow) * 108 + 14;
  };
  row('Verde Iguana', 'green', Object.keys(T.green), 11);
  row('Neutros mist', 'gray', Object.keys(T.gray), 13);
  // semánticos en una fila de cuatro grupos
  s += text(M, cur + 4, 'Semánticos reconocibles: rojo error · ámbar atención · azul información · verde-azulado apoyo', { size: 15, weight: 700 });
  cur += 20;
  const groups = [['red', 'Rojo'], ['amber', 'Ámbar'], ['blue', 'Azul'], ['teal', 'Teal']];
  const total = groups.reduce((n, [g]) => n + Object.keys(T[g]).length, 0);
  const gap = 10, sw = (CW - (total - 1) * gap - 3 * 24) / total;
  let x = M;
  groups.forEach(([g], gi) => {
    Object.keys(T[g]).forEach((k) => {
      const hex = v(g, k);
      s += rect(x, cur, sw, 92, 22, hex, `stroke="rgba(21,27,18,.08)" stroke-width="1"`);
      s += text(x + 12, cur + 34, k, { size: 14, weight: 800, fill: onColor(hex) });
      s += text(x + 12, cur + 72, hex, { size: 11, mono: true, fill: onColor(hex) });
      x += sw + gap;
    });
    x += 14;
  });
  cur += 92 + 72;
  return { svg: s, next: cur };
}

function typography(y) {
  const h = heading(y, 'Tipografía', 'Plus Jakarta Sans y JetBrains Mono', 'Plus Jakarta Sans para todo; JetBrains Mono en etiquetas y cifras de apoyo. Los números, siempre tabulares.');
  let s = h.svg;
  let cur = h.next;
  const rows = [
    ['5xl · 64/800', '$7.110,12', 64, 800, -2.5], ['3xl · 36/800', 'Bienvenido, Esteban', 36, 800, -1.4], ['2xl · 28/700', 'Resumen financiero', 28, 700, -0.8],
    ['xl · 22/700', 'Ingresos del mes', 22, 700, -0.4], ['md · 16/500', 'Tu próxima cita es mañana a las 09:30 con Esteban.', 16, 500, 0], ['xs · 12/mono', 'LUNES, 19 DE OCTUBRE', 12, 500, 1],
  ];
  s += rect(M, cur, CW, rows.length * 86 + 24, 36, '#FFFFFF', 'filter="url(#sh1)"');
  rows.forEach((r, i) => {
    const yy = cur + 60 + i * 86;
    s += text(M + 40, yy, r[0], { size: 13, mono: true, fill: v('gray', '500') });
    s += `<text x="${M + 300}" y="${yy}" font-family="${i === 5 ? 'mono' : 'sans'}" font-size="${r[2]}" font-weight="${r[3]}" letter-spacing="${r[4]}" fill="${INK}">${esc(r[1])}</text>`;
  });
  cur += rows.length * 86 + 24 + 72;
  return { svg: s, next: cur };
}

function shape(y) {
  const h = heading(y, 'Forma y sombra', 'Esquinas redondeadas, sombras suaves teñidas de verde', 'Sin bordes ni divisores rectos: se separa con tono, sombra y espacio. El navegador no es una píldora.');
  let s = h.svg;
  let cur = h.next;
  const radii = [['xs', 8], ['sm', 12], ['md', 16], ['lg', 24], ['xl', 32], ['pill', 999]];
  radii.forEach(([n, r], i) => {
    const x = M + i * 124;
    s += rect(x, cur, 104, 104, Math.min(r, 52), v('green', '100'), `stroke="${v('green', '300')}" stroke-width="2"`);
    s += text(x + 52, cur + 134, `radius-${n}`, { size: 12, mono: true, anchor: 'middle', fill: v('gray', '600') });
  });
  [['shadow-1', 'sh1'], ['shadow-2', 'sh2'], ['shadow-3', 'sh3']].forEach(([n, f], i) => {
    const x = M + 800 + i * 224;
    s += rect(x, cur, 184, 104, 32, '#FFFFFF', `filter="url(#${f})"`);
    s += text(x + 92, cur + 134, n, { size: 12, mono: true, anchor: 'middle', fill: v('gray', '600') });
  });
  return { svg: s, next: cur + 134 + 72 };
}

function components(y) {
  const h = heading(y, 'Componentes', 'Botones, chips, tarjetas y gráficos', 'Primario lima con tinta oscura; oscuro para usarlo sobre lima. Todo se agranda al tocar y se encoge al presionar.');
  let s = h.svg;
  let cur = h.next;

  // Botones
  const pill = (x, yy, w, hgt, label, bg, fg, extra = '') => rect(x, yy, w, hgt, hgt / 2, bg, extra) + text(x + w / 2, yy + hgt / 2 + 6, label, { size: 16, weight: 700, fill: fg, anchor: 'middle' });
  s += pill(M, cur, 150, 52, 'Principal', LIME, INK, 'filter="url(#shLime)"');
  s += pill(M + 166, cur, 130, 52, 'Oscuro', DEEP, LIME);
  s += pill(M + 312, cur, 140, 52, 'Secundario', v('green', '100'), v('green', '800'));
  s += pill(M + 468, cur, 130, 52, 'Gris', v('gray', '100'), INK);
  s += pill(M + 614, cur, 130, 52, 'Eliminar', v('red', '50'), v('red', '700'));
  // botón flecha
  s += `<circle cx="${M + 800}" cy="${cur + 26}" r="28" fill="${LIME}"/>` + icon('arrow-ur', M + 800 - 14, cur + 26 - 14, 28, { tint: 'rgba(23,51,11,.2)' });
  // chips
  const chip = (x, label, bg, fg, w) => rect(x, cur + 12, w, 30, 15, bg) + text(x + w / 2, cur + 32, label, { size: 13, weight: 700, fill: fg, anchor: 'middle' });
  s += chip(M + 860, 'Pagado', v('green', '100'), v('green', '800'), 84);
  s += chip(M + 954, 'Sin pagar', v('amber', '100'), INK, 98);
  s += chip(M + 1062, 'Cancelada', v('red', '50'), v('red', '700'), 104);
  s += chip(M + 1176, 'Nuevo', v('blue', '50'), v('blue', '700'), 76);
  s += rect(M + 1262, cur + 12, 130, 30, 15, v('green', '100')) + icon('up', M + 1268, cur + 16, 22, { ink: v('green', '700') }) + text(M + 1294, cur + 32, '18% más', { size: 13, weight: 700, fill: v('green', '700') });
  cur += 100;

  // Tarjetas
  const cw = (CW - 2 * 24) / 3;
  // destacada
  s += rect(M, cur, cw, 220, 36, LIME);
  s += `<clipPath id="c1"><rect x="${M}" y="${cur}" width="${cw}" height="220" rx="36"/></clipPath><g clip-path="url(#c1)">${star(M + cw - 40, cur + 190, 110, '#FFFFFF', 0.34)}</g>`;
  s += text(M + 32, cur + 48, 'PRÓXIMA CITA · MAÑANA', { size: 12, mono: true, fill: 'rgba(21,27,18,.72)', spacing: 1.2 });
  s += text(M + 32, cur + 124, '09:30', { size: 72, weight: 800, spacing: -3 });
  s += text(M + 32, cur + 162, 'Esteban Andrade', { size: 20, weight: 800 });
  s += text(M + 32, cur + 188, 'Corte de cabello · 60 min', { size: 15, fill: 'rgba(21,27,18,.78)' });
  // inversa
  const x2 = M + cw + 24;
  s += rect(x2, cur, cw, 220, 36, DEEP);
  s += `<clipPath id="c2"><rect x="${x2}" y="${cur}" width="${cw}" height="220" rx="36"/></clipPath><g clip-path="url(#c2)">${star(x2 + cw - 40, cur + 40, 110, LIME, 0.12)}</g>`;
  s += text(x2 + 32, cur + 48, 'COBRADO HOY', { size: 12, mono: true, fill: LIME, spacing: 1.2 });
  s += text(x2 + 32, cur + 116, '$1.280,50', { size: 56, weight: 800, fill: LIME, spacing: -2.2 });
  const ly = cur;
  s += `<path d="M${x2 + 32},${ly + 190} C${x2 + 90},${ly + 184} ${x2 + 120},${ly + 150} ${x2 + 170},${ly + 162} S${x2 + 250},${ly + 128} ${x2 + 320},${ly + 140}" fill="none" stroke="${LIME}" stroke-width="4" stroke-linecap="round"/>` + `<circle cx="${x2 + 320}" cy="${ly + 140}" r="7" fill="${DEEP}" stroke="${LIME}" stroke-width="4"/>`;
  // blanca
  const x3 = M + 2 * (cw + 24);
  s += rect(x3, cur, cw, 220, 36, '#FFFFFF', 'filter="url(#sh1)"');
  s += text(x3 + 32, cur + 48, 'Días más fuertes', { size: 19, weight: 800 });
  const bars = [0.45, 0.3, 0.38, 0.62, 1, 0.7, 0.12];
  const names = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  bars.forEach((b, i) => {
    const bw = (cw - 64 - 6 * 12) / 7, bx = x3 + 32 + i * (bw + 12), bh = 100 * b + 14;
    s += `<rect x="${bx}" y="${cur + 188 - 24 - bh}" width="${bw}" height="${bh}" rx="${Math.min(bw / 2, 16)}" fill="${i === 4 ? v('green', '600') : v('green', '200')}"/>`;
    s += text(bx + bw / 2, cur + 202, names[i], { size: 12, weight: 700, anchor: 'middle', fill: v('gray', '600') });
  });
  cur += 220 + 28;

  // Fila: segmentado, interruptor, campo, avatar, fila de lista
  s += rect(M, cur, 330, 56, 28, v('gray', '100'));
  s += rect(M + 6, cur + 6, 100, 44, 22, LIME, 'filter="url(#shLime)"');
  s += text(M + 56, cur + 34, 'Día', { size: 15, weight: 700, anchor: 'middle' });
  s += text(M + 166, cur + 34, 'Semana', { size: 15, weight: 600, anchor: 'middle', fill: v('gray', '600') });
  s += text(M + 266, cur + 34, 'Mes', { size: 15, weight: 600, anchor: 'middle', fill: v('gray', '600') });
  // interruptor
  s += rect(M + 370, cur + 11, 56, 34, 17, v('green', '600')) + `<circle cx="${M + 370 + 39}" cy="${cur + 28}" r="13" fill="#fff"/>`;
  s += rect(M + 442, cur + 11, 56, 34, 17, v('gray', '400')) + `<circle cx="${M + 442 + 17}" cy="${cur + 28}" r="13" fill="#fff"/>`;
  // campo
  s += rect(M + 530, cur, 300, 56, 18, v('gray', '25'), `stroke="${v('gray', '400')}" stroke-width="1.5"`);
  s += text(M + 556, cur + 34, 'Ej. Rosa León', { size: 16, fill: v('gray', '500') });
  // búsqueda
  s += rect(M + 850, cur, 270, 56, 28, v('gray', '100')) + icon('search', M + 874, cur + 16, 24) + text(M + 912, cur + 34, 'Buscar cliente', { size: 15, fill: v('gray', '500') });
  // fila de lista
  s += rect(M + 1140, cur - 6, CW - 1140, 68, 24, v('gray', '25'));
  s += `<circle cx="${M + 1140 + 36}" cy="${cur + 28}" r="22" fill="${v('green', '100')}"/>` + text(M + 1140 + 36, cur + 34, 'JP', { size: 14, weight: 800, anchor: 'middle', fill: v('green', '800') });
  s += text(M + 1140 + 74, cur + 24, 'Julián Paredes', { size: 15, weight: 700 }) + text(M + 1140 + 74, cur + 44, 'Corte de cabello · ayer', { size: 12, fill: v('gray', '500') });
  s += rect(CW + M - 90, cur + 12, 74, 28, 14, v('green', '100')) + text(CW + M - 53, cur + 31, 'Pagado', { size: 12, weight: 700, anchor: 'middle', fill: v('green', '800') });
  cur += 56 + 72;
  return { svg: s, next: cur };
}

function footer(y) {
  let s = text(M, y, `Iguana Design System v${VERSION} · generado desde design-system/tokens.json e icons.js`, { size: 13, mono: true, fill: v('gray', '500') });
  s += text(W - M, y, 'iguana.ec', { size: 13, mono: true, anchor: 'end', fill: v('gray', '500') });
  return { svg: s, next: y + 40 };
}

/* ---------- Armado ---------- */
function compose(parts, width = W) {
  let y = 64;
  let body = '';
  for (const part of parts) {
    const r = part(y);
    body += r.svg;
    y = r.next;
  }
  const height = y;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Iguana Design System">
<title>Iguana Design System v${VERSION}</title>
${DEFS}
<rect width="${width}" height="${height}" fill="${BG}"/>
${body}
</svg>
`;
}

writeFileSync(join(here, 'iguana-design-system.svg'), compose([hero, (y) => iconography(y), colors, typography, shape, components, footer]));
writeFileSync(join(here, 'iguana-iconos.svg'), compose([(y) => {
  let s = text(M, y + 16, `IGUANA DESIGN SYSTEM · V${VERSION} · ICONOGRAFÍA`, { size: 13, mono: true, fill: v('gray', '500'), spacing: 1.5 });
  return { svg: s, next: y + 44 };
}, (y) => iconography(y, { title: false }), footer]));

// Sprite reutilizable: la mancha usa --ig-icon-tint (por defecto lima) y el trazo currentColor.
const sprite = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
${ICONS.map((i) => `<symbol id="i-${i.name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${i.body}</symbol>`).join('\n')}
</defs>
</svg>
`;
writeFileSync(join(here, 'iguana-sprite.svg'), sprite);
console.log(`OK · ${ICONS.length} iconos`);
