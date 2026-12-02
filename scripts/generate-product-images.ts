// Draws the demo store's product photos, banners and promo image, and the
// tiny blurred previews next/image shows while they load.
//
//   npm run images:generate
//
// Every image is an SVG illustration built from the `art` field of each
// product in db/catalog.ts, rendered to WebP with sharp. The same drawing
// is reused across a product's shots, so its photos always match.
//
// Output:
//   public/images/products/<slug>/<n>.webp   product photos (1200 x 1200)
//   public/images/banners/<slug>.webp        home page carousel (1920 x 720;
//                                            photo banners are 1920 x 823)
//   public/images/promo.jpg                  deal of the month (600 x 400)
//   lib/image-placeholders.json              blurDataURL for each image
//
// Products whose folder has an ai-photos.json, and banners with a
// <slug>.ai.json next to them (real photos from generate-ai-photos.ts), are
// left alone; only their placeholders are refreshed.

import sharp from 'sharp';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  BRAND,
  catalog,
  FINISH_COLORS,
  type CatalogEntry,
  type CoffeeArt,
  type GearArt,
  type GearDrawing,
} from '../db/catalog';
import { bannerImagePath, productImagePaths } from '../db/sample-data';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const PLACEHOLDERS_FILE = path.join(ROOT, 'lib', 'image-placeholders.json');

const SIZE = 1200;
const CREAM = '#F3EBDD';
const SANS = "'URW Gothic', 'Nimbus Sans', sans-serif";
const SERIF = "'C059', 'P052', serif";
const MONO = "'Nimbus Mono PS', monospace";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type Gfx = { defs: string; body: string };

type Rect = [x: number, y: number, w: number, h: number];

type Drawing = Gfx & { width: number; height: number; detail: Rect };

function hash(text: string) {
  let value = 2166136261;

  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }

  return value >>> 0;
}

// Seeded random numbers, so the images come out the same on every run
function random(seed: string) {
  let state = hash(seed);

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgb(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mix(a: string, b: string, amount: number) {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  const channel = (x: number, y: number) =>
    Math.round(x + (y - x) * amount)
      .toString(16)
      .padStart(2, '0');

  return `#${channel(r1, r2)}${channel(g1, g2)}${channel(b1, b2)}`;
}

const lighten = (color: string, amount: number) =>
  mix(color, '#ffffff', amount);

const darken = (color: string, amount: number) => mix(color, '#000000', amount);

function luminance(color: string) {
  const [r, g, b] = rgb(color);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function esc(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function wrap(text: string, maxChars: number) {
  const lines: string[] = [];
  let line = '';

  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }

  if (line) lines.push(line);
  return lines;
}

// Horizontal shading that makes a flat shape look round
function cylinder(id: string, color: string) {
  return `
    <linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${darken(color, 0.3)}"/>
      <stop offset="0.18" stop-color="${lighten(color, 0.12)}"/>
      <stop offset="0.45" stop-color="${color}"/>
      <stop offset="0.82" stop-color="${darken(color, 0.16)}"/>
      <stop offset="1" stop-color="${darken(color, 0.34)}"/>
    </linearGradient>`;
}

function vertical(id: string, top: string, bottom: string) {
  return `
    <linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="${top}"/>
      <stop offset="1" stop-color="${bottom}"/>
    </linearGradient>`;
}

function svg(width: number, height: number, gfx: Gfx, viewBox?: Rect) {
  const box = viewBox ? viewBox.join(' ') : `0 0 ${width} ${height}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}">
  <defs>${gfx.defs}</defs>
  ${gfx.body}
</svg>`;
}

function join(...parts: Gfx[]): Gfx {
  return {
    defs: parts.map((part) => part.defs).join(''),
    body: parts.map((part) => part.body).join(''),
  };
}

// Soft studio backdrop with a lighter centre
function backdrop(id: string, color: string, width: number, height: number) {
  return {
    defs: `
      ${vertical(`${id}-wall`, lighten(color, 0.12), darken(color, 0.06))}
      <radialGradient id="${id}-glow" cx="0.5" cy="0.42" r="0.6">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>`,
    body: `
      <rect width="${width}" height="${height}" fill="url(#${id}-wall)"/>
      <rect width="${width}" height="${height}" fill="url(#${id}-glow)"/>`,
  };
}

function shadow(id: string, cx: number, cy: number, rx: number, ry: number) {
  return {
    defs: `
      <radialGradient id="${id}">
        <stop offset="0" stop-color="#000000" stop-opacity="0.32"/>
        <stop offset="0.6" stop-color="#000000" stop-opacity="0.12"/>
        <stop offset="1" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>`,
    body: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`,
  };
}

// Puts a drawing on the canvas: centred on cx, standing on `bottom`, scaled
// to fit inside maxW x maxH. Returns the placed graphic and its transform.
function place(
  drawing: Drawing,
  cx: number,
  bottom: number,
  maxW: number,
  maxH: number,
  rotate = 0
) {
  const scale = Math.min(maxW / drawing.width, maxH / drawing.height);
  const x = cx - (drawing.width * scale) / 2;
  const y = bottom - drawing.height * scale;
  const pivot = `${drawing.width / 2} ${drawing.height}`;

  return {
    scale,
    x,
    y,
    gfx: {
      defs: drawing.defs,
      body: `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${rotate} ${pivot})">${drawing.body}</g>`,
    },
  };
}

// ---------------------------------------------------------------------------
// Coffee: beans and bags
// ---------------------------------------------------------------------------

const BEAN_COLORS = {
  Light: '#8A5A35',
  Medium: '#6B4226',
  Dark: '#3A2416',
};

function bean(x: number, y: number, r: number, angle: number, color: string) {
  return `
    <g transform="translate(${x} ${y}) rotate(${angle})">
      <ellipse rx="${r}" ry="${r * 0.72}" fill="${color}"/>
      <ellipse cx="${-r * 0.28}" cy="${-r * 0.3}" rx="${r * 0.42}" ry="${r * 0.2}" fill="#ffffff" opacity="0.14"/>
      <path d="M${-r * 0.78},0 C${-r * 0.3},${-r * 0.28} ${r * 0.3},${r * 0.28} ${r * 0.78},0" fill="none" stroke="${darken(color, 0.5)}" stroke-width="${r * 0.13}" stroke-linecap="round"/>
    </g>`;
}

function scatterBeans(
  seed: string,
  count: number,
  area: Rect,
  size: number,
  roast: keyof typeof BEAN_COLORS
) {
  const rand = random(seed);
  const [ax, ay, aw, ah] = area;
  let body = '';

  for (let i = 0; i < count; i++) {
    const color = mix(BEAN_COLORS[roast], '#000000', rand() * 0.25);
    body += bean(
      ax + rand() * aw,
      ay + rand() * ah,
      size * (0.85 + rand() * 0.3),
      rand() * 360,
      color
    );
  }

  return body;
}

function roastOf(entry: CatalogEntry): keyof typeof BEAN_COLORS {
  const first = entry.axes.roast?.[0];
  const label = typeof first === 'object' ? first.value : first;
  return (label as keyof typeof BEAN_COLORS) ?? 'Medium';
}

function roastLabel(entry: CatalogEntry) {
  const roasts = (entry.axes.roast ?? []).map((roast) =>
    typeof roast === 'object' ? roast.value : roast
  );
  return `${roasts.join(' · ')} roast`.toUpperCase();
}

function weightLabel(entry: CatalogEntry) {
  const first = entry.axes.weight?.[0];
  return typeof first === 'object' ? first.value : (first ?? '');
}

// A stand-up coffee pouch, 480 x 680, front or back
function coffeeBag(
  id: string,
  entry: CatalogEntry,
  art: CoffeeArt,
  side: 'front' | 'back'
): Drawing {
  const bag = art.bag;
  const label = '#F6EFE3';
  // Light bags get a darker shade of their colour for the label text, and
  // accents that are too pale to see on the cream label fall back to that ink
  const ink = luminance(bag) > 0.45 ? darken(bag, 0.55) : bag;
  const accent = luminance(art.accent) > 0.8 ? ink : art.accent;

  let teeth = 'M30,52';
  for (let x = 30; x < 450; x += 14) {
    teeth += ` L${x + 7},40 L${x + 14},52`;
  }

  // Shrink long names so they fit the 300px-wide label
  const titleSize = Math.min(76, Math.floor(290 / (art.title.length * 0.6)));

  const level = { Light: 1, Medium: 2, Dark: 3 }[roastOf(entry)];
  const dots = [0, 1, 2]
    .map(
      (i) =>
        `<circle cx="${210 + i * 30}" cy="478" r="10" fill="${i < level ? accent : 'none'}" stroke="${accent}" stroke-width="3"/>`
    )
    .join('');

  let labelContent: string;

  if (side === 'front') {
    labelContent = `
      <text x="240" y="272" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="24" letter-spacing="5" fill="${ink}">${esc(BRAND.toUpperCase())}</text>
      <line x1="150" y1="296" x2="330" y2="296" stroke="${accent}" stroke-width="3"/>
      <text x="240" y="${330 + titleSize * 0.7}" text-anchor="middle" font-family="${SERIF}" font-weight="bold" font-style="italic" font-size="${titleSize}" fill="${ink}">${esc(art.title)}</text>
      <text x="240" y="436" text-anchor="middle" font-family="${SANS}" font-size="24" letter-spacing="4" fill="${darken(ink, 0.1)}">${esc(art.subtitle.toUpperCase())}</text>
      ${dots}
      <text x="240" y="524" text-anchor="middle" font-family="${SANS}" font-size="17" letter-spacing="3" fill="${ink}">${esc(roastLabel(entry))}</text>
      <text x="240" y="574" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="20" letter-spacing="2" fill="${ink}">${esc(weightLabel(entry))}</text>`;
  } else {
    const notes = (entry.tastingNotes ?? [])
      .map(
        (note, i) =>
          `<text x="240" y="${330 + i * 42}" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="32" fill="${ink}">${esc(note)}</text>`
      )
      .join('');
    const origin = wrap(entry.origin ?? 'House blend', 28)
      .map(
        (line, i) =>
          `<text x="240" y="${494 + i * 22}" text-anchor="middle" font-family="${SANS}" font-size="18" fill="${ink}">${esc(line)}</text>`
      )
      .join('');

    labelContent = `
      <text x="240" y="272" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="20" letter-spacing="5" fill="${ink}">TASTING NOTES</text>
      <line x1="170" y1="290" x2="310" y2="290" stroke="${accent}" stroke-width="3"/>
      ${notes}
      <text x="240" y="470" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="15" letter-spacing="4" fill="${ink}">ORIGIN</text>
      ${origin}
      <text x="240" y="572" text-anchor="middle" font-family="${SANS}" font-size="15" letter-spacing="2" fill="${ink}">${esc((entry.process ?? '').toUpperCase())}</text>`;
  }

  return {
    width: 480,
    height: 680,
    detail: [60, 200, 360, 360],
    defs: `
      ${cylinder(`${id}-bag`, bag)}
      ${cylinder(`${id}-top`, lighten(bag, 0.08))}`,
    body: `
      <path d="M30,90 L450,90 L472,640 C473,664 455,680 430,680 L50,680 C25,680 7,664 8,640 Z" fill="url(#${id}-bag)"/>
      <path d="${teeth} L450,52 L450,100 L30,100 Z" fill="url(#${id}-top)"/>
      <rect x="30" y="96" width="420" height="5" fill="${darken(bag, 0.3)}" opacity="0.6"/>
      <path d="M16,640 C120,660 360,660 464,640" fill="none" stroke="${darken(bag, 0.35)}" stroke-width="3" opacity="0.5"/>
      <circle cx="388" cy="150" r="17" fill="${darken(bag, 0.25)}"/>
      <circle cx="388" cy="150" r="8" fill="${lighten(bag, 0.15)}"/>
      ${
        side === 'front'
          ? `<path d="M210,192 L210,166 C210,140 270,140 270,166 L270,192 Z" fill="none" stroke="${art.accent}" stroke-width="5"/>
             <path d="M240,188 C228,176 236,166 240,158 C244,166 252,176 240,188 Z" fill="${art.accent}"/>`
          : ''
      }
      <rect x="70" y="220" width="340" height="390" rx="14" fill="${label}"/>
      <rect x="82" y="232" width="316" height="366" rx="8" fill="none" stroke="${accent}" stroke-width="2" opacity="0.7"/>
      ${labelContent}`,
  };
}

function coffeeShot(entry: CatalogEntry, art: CoffeeArt, shot: CoffeeArt['shots'][number]) {
  const id = `${entry.slug}-${shot}`;
  const roast = roastOf(entry);

  if (shot === 'front' || shot === 'back') {
    const wall =
      shot === 'front' ? mix(art.bag, CREAM, 0.84) : mix(art.accent, CREAM, 0.55);
    const placed = place(
      coffeeBag(`${id}-bag`, entry, art, shot),
      600,
      1020,
      640,
      860,
      shot === 'back' ? -4 : 0
    );

    return svg(
      SIZE,
      SIZE,
      join(
        backdrop(`${id}-bg`, wall, SIZE, SIZE),
        shadow(`${id}-sh`, 600, 1022, 360, 46),
        placed.gfx,
        {
          defs: '',
          body: scatterBeans(id, shot === 'front' ? 9 : 5, [120, 1030, 960, 110], 30, roast),
        }
      )
    );
  }

  if (shot === 'beans') {
    const tagInk = luminance(art.bag) > 0.45 ? darken(art.bag, 0.55) : art.bag;
    const field = scatterBeans(id, 420, [-60, -60, SIZE + 120, SIZE + 120], 46, roast);

    return svg(
      SIZE,
      SIZE,
      join(
        { defs: '', body: `<rect width="${SIZE}" height="${SIZE}" fill="${darken(BEAN_COLORS[roast], 0.45)}"/>` },
        { defs: '', body: field },
        {
          defs: '',
          body: `
            <rect x="80" y="930" width="760" height="190" rx="16" fill="#F6EFE3"/>
            <text x="120" y="1012" font-family="${SERIF}" font-weight="bold" font-style="italic" font-size="56" fill="${tagInk}">${esc(art.title)}</text>
            <text x="122" y="1070" font-family="${SANS}" font-size="20" letter-spacing="3" fill="${tagInk}">${esc((entry.tastingNotes ?? []).join(' · ').toUpperCase())}</text>`,
        }
      )
    );
  }

  // Top-down cup on a table, with the bag beside it
  const table = mix(art.bag, '#D9C4A5', 0.82);
  const cup = `
    <circle cx="790" cy="660" r="270" fill="#000000" opacity="0.12"/>
    <circle cx="775" cy="640" r="270" fill="#F7F2EA"/>
    <circle cx="775" cy="640" r="236" fill="none" stroke="#E4DCCF" stroke-width="4"/>
    <rect x="900" y="770" width="150" height="56" rx="28" fill="#F7F2EA" transform="rotate(38 900 770)"/>
    <circle cx="780" cy="648" r="190" fill="#000000" opacity="0.1"/>
    <circle cx="775" cy="640" r="190" fill="#FCFAF6"/>
    <circle cx="775" cy="640" r="160" fill="url(#${id}-coffee)"/>
    <path d="M775,560 C740,520 690,560 720,605 C740,635 775,660 775,700 C775,660 810,635 830,605 C860,560 810,520 775,560 Z" fill="#EBD3B0" opacity="0.85"/>
    <ellipse cx="720" cy="575" rx="40" ry="14" fill="#ffffff" opacity="0.2" transform="rotate(-35 720 575)"/>
    <rect x="530" y="880" width="220" height="22" rx="11" fill="#C7CACE" transform="rotate(-20 530 880)"/>
    <ellipse cx="760" cy="815" rx="40" ry="26" fill="#C7CACE" transform="rotate(-20 760 815)"/>`;

  const placedBag = place(coffeeBag(`${id}-bag`, entry, art, 'front'), 260, 860, 380, 540, -8);

  return svg(
    SIZE,
    SIZE,
    join(
      {
        defs: `
          <radialGradient id="${id}-coffee">
            <stop offset="0" stop-color="#B98352"/>
            <stop offset="0.55" stop-color="#8A5530"/>
            <stop offset="0.9" stop-color="#4A2A17"/>
            <stop offset="1" stop-color="#2E190D"/>
          </radialGradient>`,
        body: `<rect width="${SIZE}" height="${SIZE}" fill="${table}"/>`,
      },
      shadow(`${id}-sh`, 270, 860, 230, 40),
      placedBag.gfx,
      { defs: '', body: cup },
      { defs: '', body: scatterBeans(id, 14, [80, 900, 380, 220], 30, roast) }
    )
  );
}

// ---------------------------------------------------------------------------
// Gear drawings. Each one is drawn in its own local coordinates.
// ---------------------------------------------------------------------------

type Drawer = (id: string, color: string, accent: string) => Drawing;

const METAL = '#C7CACE';
const WOOD = '#A8703F';

const drawers: Record<GearDrawing, Drawer> = {
  dripper: (id, c) => {
    let ribs = '';
    for (let i = -3; i <= 3; i++) {
      ribs += `<line x1="${280 + i * 56}" y1="100" x2="${280 + i * 22}" y2="430" stroke="${darken(c, 0.25)}" stroke-width="4" opacity="0.25"/>`;
    }

    return {
      width: 560,
      height: 510,
      detail: [70, 20, 330, 330],
      defs: `${cylinder(`${id}-body`, c)}${cylinder(`${id}-base`, darken(c, 0.06))}`,
      body: `
        <path d="M450,140 C555,140 555,310 410,312" fill="none" stroke="${darken(c, 0.12)}" stroke-width="40" stroke-linecap="round"/>
        <ellipse cx="280" cy="474" rx="172" ry="34" fill="${darken(c, 0.3)}"/>
        <rect x="108" y="442" width="344" height="32" fill="url(#${id}-base)"/>
        <ellipse cx="280" cy="442" rx="172" ry="34" fill="${lighten(c, 0.1)}"/>
        <path d="M70,80 L490,80 L370,442 L190,442 Z" fill="url(#${id}-body)"/>
        ${ribs}
        <ellipse cx="280" cy="80" rx="210" ry="40" fill="${lighten(c, 0.16)}"/>
        <ellipse cx="280" cy="85" rx="188" ry="31" fill="${darken(c, 0.32)}"/>
        <ellipse cx="280" cy="94" rx="158" ry="21" fill="#5A3A24"/>
        <ellipse cx="255" cy="90" rx="62" ry="8" fill="#9A6A40" opacity="0.6"/>`,
    };
  },

  hourglass: (id, c, accent) => {
    const glass =
      'M70,30 L370,30 L252,318 C250,330 250,342 256,352 C380,452 410,560 400,640 C390,712 330,732 220,732 C110,732 50,712 40,640 C30,560 60,452 184,352 C190,342 190,330 188,318 Z';

    let grain = '';
    for (let i = 0; i < 5; i++) {
      grain += `<path d="M${132 + i * 14},${262 + i * 6} C${150 + i * 14},${300} ${140 + i * 14},${350} ${150 + i * 12},${392}" fill="none" stroke="${darken(c, 0.25)}" stroke-width="2" opacity="0.4"/>`;
      grain += `<path d="M${308 - i * 14},${262 + i * 6} C${290 - i * 14},${300} ${300 - i * 14},${350} ${290 - i * 12},${392}" fill="none" stroke="${darken(c, 0.25)}" stroke-width="2" opacity="0.4"/>`;
    }

    return {
      width: 440,
      height: 740,
      detail: [90, 220, 260, 260],
      defs: `
        <clipPath id="${id}-clip"><path d="${glass}"/></clipPath>
        ${cylinder(`${id}-wood`, c)}`,
      body: `
        <path d="${glass}" fill="#ffffff" fill-opacity="0.3"/>
        <g clip-path="url(#${id}-clip)">
          <rect x="0" y="560" width="440" height="200" fill="#4A2A18"/>
          <rect x="0" y="560" width="440" height="16" fill="#7A4A2A"/>
        </g>
        <path d="${glass}" fill="none" stroke="#ffffff" stroke-opacity="0.9" stroke-width="5"/>
        <path d="${glass}" fill="none" stroke="#000000" stroke-opacity="0.12" stroke-width="2"/>
        <path d="M100,60 L196,288" stroke="#ffffff" stroke-opacity="0.75" stroke-width="10" stroke-linecap="round"/>
        <path d="M88,560 C78,620 92,676 130,700" fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="10" stroke-linecap="round"/>
        <path d="M118,252 L204,272 L206,382 L132,404 Z" fill="url(#${id}-wood)"/>
        <path d="M322,252 L236,272 L234,382 L308,404 Z" fill="url(#${id}-wood)"/>
        ${grain}
        <line x1="126" y1="328" x2="314" y2="328" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
        <line x1="314" y1="328" x2="336" y2="372" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="340" cy="384" r="14" fill="${darken(c, 0.2)}"/>`,
    };
  },

  press: (id, c, accent) => ({
    width: 470,
    height: 700,
    detail: [50, 0, 330, 330],
    defs: `${cylinder(`${id}-metal`, c)}`,
    body: `
      <path d="M378,210 C468,210 468,520 378,520" fill="none" stroke="${darken(c, 0.05)}" stroke-width="34" stroke-linecap="round"/>
      <rect x="90" y="150" width="280" height="480" fill="#ffffff" fill-opacity="0.3"/>
      <rect x="94" y="252" width="272" height="376" fill="#3B2416"/>
      <rect x="94" y="252" width="272" height="22" fill="#A8703F"/>
      <rect x="222" y="30" width="16" height="226" fill="${darken(c, 0.15)}"/>
      <rect x="94" y="244" width="272" height="10" fill="${darken(c, 0.25)}"/>
      <rect x="90" y="150" width="280" height="480" fill="none" stroke="#ffffff" stroke-opacity="0.8" stroke-width="4"/>
      <line x1="122" y1="176" x2="122" y2="600" stroke="#ffffff" stroke-opacity="0.55" stroke-width="10" stroke-linecap="round"/>
      <rect x="80" y="140" width="300" height="26" fill="url(#${id}-metal)"/>
      <rect x="80" y="150" width="18" height="460" fill="url(#${id}-metal)"/>
      <rect x="362" y="150" width="18" height="460" fill="url(#${id}-metal)"/>
      <rect x="80" y="590" width="300" height="62" rx="10" fill="url(#${id}-metal)"/>
      <rect x="96" y="652" width="40" height="16" rx="6" fill="${darken(c, 0.3)}"/>
      <rect x="324" y="652" width="40" height="16" rx="6" fill="${darken(c, 0.3)}"/>
      <rect x="74" y="100" width="312" height="46" rx="12" fill="url(#${id}-metal)"/>
      <circle cx="230" cy="40" r="30" fill="${accent}"/>
      <ellipse cx="220" cy="30" rx="12" ry="7" fill="#ffffff" opacity="0.25"/>`,
  }),

  coldbrew: (id, c, accent) => ({
    width: 420,
    height: 720,
    detail: [30, 40, 360, 360],
    defs: `
      <clipPath id="${id}-jar"><rect x="60" y="130" width="300" height="570" rx="36"/></clipPath>
      ${vertical(`${id}-brew`, darken(accent, 0.05), '#24130A')}
      ${cylinder(`${id}-lid`, c)}
      <pattern id="${id}-mesh" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="#B8BCC2"/>
        <path d="M0,5 L10,5 M5,0 L5,10" stroke="#8E9298" stroke-width="1.5"/>
      </pattern>`,
    body: `
      <rect x="60" y="130" width="300" height="570" rx="36" fill="#ffffff" fill-opacity="0.3"/>
      <g clip-path="url(#${id}-jar)">
        <rect x="0" y="250" width="420" height="460" fill="url(#${id}-brew)"/>
      </g>
      <rect x="150" y="120" width="120" height="520" rx="14" fill="url(#${id}-mesh)" opacity="0.75"/>
      <rect x="156" y="380" width="108" height="254" rx="10" fill="#2A1A10" opacity="0.65"/>
      <rect x="60" y="130" width="300" height="570" rx="36" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="5"/>
      <line x1="92" y1="180" x2="92" y2="660" stroke="#ffffff" stroke-opacity="0.55" stroke-width="10" stroke-linecap="round"/>
      <rect x="48" y="70" width="324" height="70" rx="14" fill="url(#${id}-lid)"/>
      <rect x="48" y="126" width="324" height="12" fill="${darken(c, 0.3)}"/>`,
  }),

  moka: (id, c, accent) => ({
    width: 440,
    height: 720,
    detail: [10, 60, 380, 380],
    defs: `${cylinder(`${id}-metal`, c)}`,
    body: `
      <path d="M330,180 C440,180 440,392 320,392" fill="none" stroke="${accent}" stroke-width="36" stroke-linecap="round"/>
      <polygon points="90,720 330,720 300,440 120,440" fill="url(#${id}-metal)"/>
      <path d="M150,440 L130,720 M210,440 L210,720 M270,440 L290,720" stroke="${darken(c, 0.2)}" stroke-width="3" opacity="0.5"/>
      <circle cx="292" cy="560" r="12" fill="${darken(c, 0.35)}"/>
      <rect x="106" y="408" width="208" height="36" fill="${darken(c, 0.22)}"/>
      <polygon points="100,410 320,410 350,160 70,160" fill="url(#${id}-metal)"/>
      <path d="M150,410 L138,160 M210,410 L210,160 M270,410 L282,160" stroke="${darken(c, 0.2)}" stroke-width="3" opacity="0.5"/>
      <polygon points="72,162 22,138 44,172 96,212" fill="${lighten(c, 0.05)}"/>
      <polygon points="66,162 354,162 330,116 90,116" fill="${lighten(c, 0.12)}"/>
      <rect x="185" y="80" width="50" height="40" rx="10" fill="${accent}"/>`,
  }),

  'hand-grinder': (id, c, accent) => handGrinder(id, c, accent, false),

  'travel-grinder': (id, c, accent) => handGrinder(id, c, accent, true),

  'electric-grinder': (id, c, accent) => {
    let ticks = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ticks += `<line x1="${260 + Math.cos(a) * 64}" y1="${330 + Math.sin(a) * 64}" x2="${260 + Math.cos(a) * 72}" y2="${330 + Math.sin(a) * 72}" stroke="${luminance(c) > 0.5 ? '#555555' : '#dddddd'}" stroke-width="3"/>`;
    }

    const rand = random(`${id}-beans`);
    let beans = '';
    for (let i = 0; i < 26; i++) {
      beans += bean(200 + rand() * 120, 150 + rand() * 80, 14, rand() * 360, mix(BEAN_COLORS.Medium, '#000000', rand() * 0.3));
    }

    return {
      width: 520,
      height: 760,
      detail: [150, 230, 230, 230],
      defs: `
        ${cylinder(`${id}-body`, c)}
        ${cylinder(`${id}-cup`, METAL)}
        <clipPath id="${id}-hopper"><path d="M160,40 L360,40 L330,232 L190,232 Z"/></clipPath>`,
      body: `
        <path d="M160,40 L360,40 L330,232 L190,232 Z" fill="#ffffff" fill-opacity="0.3"/>
        <g clip-path="url(#${id}-hopper)">${beans}</g>
        <path d="M160,40 L360,40 L330,232 L190,232 Z" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="4"/>
        <rect x="150" y="22" width="220" height="26" rx="10" fill="${darken(c, 0.1)}"/>
        <rect x="110" y="222" width="300" height="512" rx="36" fill="url(#${id}-body)"/>
        <circle cx="260" cy="330" r="58" fill="${darken(c, 0.18)}"/>
        <circle cx="260" cy="330" r="44" fill="${lighten(c, 0.08)}"/>
        ${ticks}
        <line x1="260" y1="330" x2="260" y2="292" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="366" cy="262" r="10" fill="${accent}"/>
        <rect x="165" y="430" width="190" height="290" rx="20" fill="${darken(c, 0.4)}"/>
        <rect x="244" y="430" width="32" height="52" fill="#151515"/>
        <path d="M318,590 C350,590 350,650 318,650" fill="none" stroke="${darken(METAL, 0.15)}" stroke-width="12"/>
        <rect x="205" y="560" width="115" height="150" rx="14" fill="url(#${id}-cup)"/>
        <rect x="100" y="726" width="320" height="26" rx="12" fill="${darken(c, 0.3)}"/>`,
    };
  },

  burrs: (id, c, accent) => {
    let teeth = '';
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      teeth += `<line x1="${190 + Math.cos(a) * 96}" y1="${220 + Math.sin(a) * 96}" x2="${190 + Math.cos(a + 0.22) * 150}" y2="${220 + Math.sin(a + 0.22) * 150}" stroke="${darken(c, 0.3)}" stroke-width="4" opacity="0.7"/>`;
    }

    let blades = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 470 + Math.cos(a) * 24;
      const y1 = 230 + Math.sin(a) * 24;
      const x2 = 470 + Math.cos(a + 0.7) * 112;
      const y2 = 230 + Math.sin(a + 0.7) * 112;
      const qx = 470 + Math.cos(a + 0.2) * 80;
      const qy = 230 + Math.sin(a + 0.2) * 80;
      blades += `<path d="M${x1},${y1} Q${qx},${qy} ${x2},${y2}" fill="none" stroke="${darken(c, 0.35)}" stroke-width="7" stroke-linecap="round"/>`;
    }

    return {
      width: 640,
      height: 440,
      detail: [30, 60, 330, 330],
      defs: `
        <radialGradient id="${id}-steel" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stop-color="${lighten(c, 0.5)}"/>
          <stop offset="0.6" stop-color="${c}"/>
          <stop offset="1" stop-color="${darken(c, 0.3)}"/>
        </radialGradient>`,
      body: `
        <ellipse cx="200" cy="390" rx="170" ry="26" fill="#000000" opacity="0.12"/>
        <ellipse cx="475" cy="370" rx="130" ry="22" fill="#000000" opacity="0.12"/>
        <circle cx="190" cy="220" r="160" fill="url(#${id}-steel)"/>
        <circle cx="190" cy="220" r="152" fill="none" stroke="${darken(c, 0.2)}" stroke-width="3"/>
        ${teeth}
        <circle cx="190" cy="220" r="92" fill="${darken(accent, 0.35)}"/>
        <circle cx="190" cy="220" r="92" fill="none" stroke="${lighten(c, 0.3)}" stroke-width="3"/>
        <circle cx="470" cy="230" r="120" fill="url(#${id}-steel)"/>
        ${blades}
        <circle cx="470" cy="230" r="24" fill="${darken(accent, 0.2)}"/>
        <polygon points="470,216 482,223 482,237 470,244 458,237 458,223" fill="${darken(accent, 0.55)}"/>`,
    };
  },

  'electric-kettle': (id, c, accent) => kettle(id, c, accent, true),

  'stovetop-kettle': (id, c, accent) => kettle(id, c, accent, false),

  scale: (id, c, accent) => scale(id, c, accent, false),

  'pocket-scale': (id, c, accent) => scale(id, c, accent, true),

  filters: (id, c) => {
    let fans = '';
    const angles = [-24, -12, 0, 12, 24];

    angles.forEach((angle, i) => {
      const paper = mix(c, '#C9B89A', i * 0.04);
      let crimp = 'M150,-200';
      for (let step = 0; step <= 10; step++) {
        const t = step / 10;
        const x = 150 - t * 115 + (step % 2 ? 6 : 0);
        const y = -200 + t * 350;
        crimp += ` L${x},${y}`;
      }

      fans += `
        <g transform="translate(300 470) rotate(${angle} 0 0) translate(0 -150)">
          <path d="M-150,-200 Q0,-236 150,-200 L35,150 L-35,150 Z" fill="${paper}" stroke="${darken(paper, 0.12)}" stroke-width="2"/>
          <path d="${crimp}" fill="none" stroke="${darken(paper, 0.18)}" stroke-width="3"/>
          <line x1="0" y1="-214" x2="0" y2="150" stroke="${darken(paper, 0.1)}" stroke-width="2" opacity="0.5"/>
        </g>`;
    });

    return {
      width: 600,
      height: 560,
      detail: [150, 40, 300, 300],
      defs: '',
      body: fans,
    };
  },

  mug: (id, c) => {
    const rand = random(`${id}-speckle`);
    let speckles = '';
    for (let i = 0; i < 90; i++) {
      speckles += `<circle cx="${100 + rand() * 290}" cy="${150 + rand() * 290}" r="${1 + rand() * 2.2}" fill="${darken(c, 0.45)}" opacity="${0.25 + rand() * 0.3}"/>`;
    }

    return {
      width: 520,
      height: 500,
      detail: [60, 70, 300, 300],
      defs: `
        ${cylinder(`${id}-body`, c)}
        ${cylinder(`${id}-clay`, '#CDB592')}
        <clipPath id="${id}-clip"><path d="M80,120 L400,120 L392,460 C390,480 375,490 355,490 L125,490 C105,490 90,480 88,460 Z"/></clipPath>`,
      body: `
        <path d="M392,200 C505,195 505,400 392,400" fill="none" stroke="${darken(c, 0.08)}" stroke-width="36" stroke-linecap="round"/>
        <path d="M80,120 L400,120 L392,460 C390,480 375,490 355,490 L125,490 C105,490 90,480 88,460 Z" fill="url(#${id}-body)"/>
        <g clip-path="url(#${id}-clip)">
          ${speckles}
          <path d="M60,452 Q90,466 120,450 Q150,436 180,454 Q210,468 240,450 Q270,434 300,452 Q330,468 360,450 Q390,436 420,452 L420,520 L60,520 Z" fill="url(#${id}-clay)"/>
        </g>
        <ellipse cx="240" cy="120" rx="160" ry="32" fill="${lighten(c, 0.16)}"/>
        <ellipse cx="240" cy="123" rx="144" ry="26" fill="${darken(c, 0.25)}"/>
        <ellipse cx="240" cy="128" rx="136" ry="21" fill="#3B2416"/>
        <ellipse cx="236" cy="128" rx="104" ry="14" fill="#8A5530" opacity="0.7"/>`,
    };
  },

  tamper: (id, c, accent) => ({
    width: 360,
    height: 560,
    detail: [20, 350, 320, 200],
    defs: `${cylinder(`${id}-wood`, accent)}${cylinder(`${id}-metal`, c)}`,
    body: `
      <path d="M180,30 C270,30 292,140 262,220 C242,272 216,300 212,360 L212,420 L148,420 L148,360 C144,300 118,272 98,220 C68,140 90,30 180,30 Z" fill="url(#${id}-wood)"/>
      <path d="M150,70 C130,110 128,170 140,220" fill="none" stroke="#ffffff" stroke-width="8" opacity="0.18" stroke-linecap="round"/>
      <rect x="136" y="410" width="88" height="22" rx="6" fill="${darken(c, 0.25)}"/>
      <rect x="40" y="430" width="280" height="110" rx="8" fill="url(#${id}-metal)"/>
      <rect x="40" y="430" width="280" height="6" fill="${lighten(c, 0.4)}"/>
      <line x1="40" y1="486" x2="320" y2="486" stroke="${darken(c, 0.3)}" stroke-width="2" opacity="0.4"/>
      <rect x="40" y="532" width="280" height="10" rx="4" fill="${darken(c, 0.3)}"/>`,
  }),

  canister: (id, c, accent) => ({
    width: 420,
    height: 620,
    detail: [40, 60, 340, 340],
    defs: `${cylinder(`${id}-body`, c)}${cylinder(`${id}-lid`, darken(c, 0.06))}${cylinder(`${id}-band`, accent)}`,
    body: `
      <rect x="70" y="170" width="280" height="440" rx="20" fill="url(#${id}-body)"/>
      <rect x="70" y="320" width="280" height="120" fill="url(#${id}-band)"/>
      <text x="210" y="376" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="22" letter-spacing="4" fill="${c}">KILN &amp;</text>
      <text x="210" y="408" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="22" letter-spacing="4" fill="${c}">CREMA</text>
      <rect x="60" y="120" width="300" height="60" rx="14" fill="url(#${id}-lid)"/>
      <rect x="180" y="80" width="60" height="46" rx="10" fill="${darken(c, 0.25)}"/>
      <circle cx="306" cy="150" r="16" fill="${lighten(c, 0.2)}" stroke="${darken(c, 0.35)}" stroke-width="3"/>
      <line x1="306" y1="150" x2="306" y2="138" stroke="${darken(c, 0.5)}" stroke-width="3"/>`,
  }),

  'knock-box': (id, c, accent) => {
    let pucks = '';
    const rand = random(`${id}-pucks`);
    for (let i = 0; i < 6; i++) {
      pucks += `<ellipse cx="${150 + rand() * 260}" cy="${172 + rand() * 20}" rx="52" ry="15" fill="${mix(accent, '#000000', rand() * 0.4)}"/>`;
    }

    return {
      width: 560,
      height: 440,
      detail: [80, 70, 400, 400],
      defs: `
        ${cylinder(`${id}-body`, c)}
        <clipPath id="${id}-mouth"><ellipse cx="280" cy="170" rx="200" ry="38"/></clipPath>`,
      body: `
        <path d="M60,170 L500,170 L480,410 C478,425 465,435 450,435 L110,435 C95,435 82,425 80,410 Z" fill="url(#${id}-body)"/>
        <ellipse cx="280" cy="170" rx="220" ry="46" fill="${lighten(c, 0.12)}"/>
        <ellipse cx="280" cy="170" rx="200" ry="38" fill="${darken(c, 0.5)}"/>
        <g clip-path="url(#${id}-mouth)">${pucks}</g>
        <rect x="70" y="146" width="420" height="28" rx="14" fill="#1E1E1E"/>
        <rect x="80" y="150" width="400" height="5" rx="2" fill="#ffffff" opacity="0.15"/>
        <rect x="100" y="428" width="360" height="12" rx="6" fill="#111111"/>`,
    };
  },
};

function handGrinder(id: string, c: string, accent: string, slim: boolean): Drawing {
  const bodyWidth = slim ? 112 : 170;
  const bx = 200 - bodyWidth / 2;
  const arm = slim ? 140 : 180;

  return {
    width: 420,
    height: 820,
    detail: [80, 0, 330, 330],
    defs: `
      ${cylinder(`${id}-body`, c)}
      ${cylinder(`${id}-cap`, lighten(c, 0.1))}
      ${cylinder(`${id}-knob`, accent)}
      <pattern id="${id}-knurl" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${darken(c, 0.18)}"/>
        <path d="M0,0 L12,12 M12,0 L0,12" stroke="${darken(c, 0.45)}" stroke-width="1.5"/>
      </pattern>`,
    body: `
      <rect x="${bx}" y="200" width="${bodyWidth}" height="600" rx="22" fill="url(#${id}-body)"/>
      <rect x="${bx - 4}" y="330" width="${bodyWidth + 8}" height="200" rx="10" fill="url(#${id}-knurl)"/>
      <rect x="${bx}" y="588" width="${bodyWidth}" height="6" fill="${darken(c, 0.4)}"/>
      <rect x="${bx}" y="778" width="${bodyWidth}" height="22" rx="10" fill="${darken(c, 0.18)}"/>
      <text x="200" y="690" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="${slim ? 14 : 18}" letter-spacing="3" fill="${lighten(c, 0.55)}" opacity="0.8">K &amp; C</text>
      <rect x="${bx + 10}" y="168" width="${bodyWidth - 20}" height="38" rx="8" fill="url(#${id}-cap)"/>
      <rect x="192" y="118" width="16" height="56" fill="#9A9DA2"/>
      <g transform="rotate(-6 200 116)">
        <rect x="190" y="104" width="${arm + 10}" height="24" rx="12" fill="#A5A8AD"/>
        <rect x="${200 + arm - 24}" y="${slim ? 54 : 30}" width="48" height="${slim ? 64 : 88}" rx="24" fill="url(#${id}-knob)"/>
      </g>`,
  };
}

function kettle(id: string, c: string, accent: string, electric: boolean): Drawing {
  const body = electric
    ? 'M160,580 L440,580 C462,580 472,562 467,540 L432,262 C428,232 408,218 380,218 L220,218 C192,218 172,232 168,262 L133,540 C128,562 138,580 160,580 Z'
    : 'M150,600 L450,600 C475,600 488,580 482,555 L440,320 C430,270 390,250 350,250 L250,250 C210,250 170,270 160,320 L118,555 C112,580 125,600 150,600 Z';

  return {
    width: 640,
    height: 640,
    detail: [0, 150, 360, 360],
    defs: `${cylinder(`${id}-body`, c)}`,
    body: `
      <path d="M175,${electric ? 500 : 520} C70,495 60,390 72,320 C80,270 60,245 18,236" fill="none" stroke="${darken(c, 0.06)}" stroke-width="26" stroke-linecap="round"/>
      <path d="M18,236 L4,232" stroke="${darken(c, 0.2)}" stroke-width="20" stroke-linecap="round"/>
      ${
        electric
          ? `<path d="M425,270 C545,262 548,520 440,525" fill="none" stroke="${darken(c, 0.04)}" stroke-width="34" stroke-linecap="round"/>
             <path d="M515,320 C532,380 530,450 512,486" fill="none" stroke="${accent}" stroke-width="28" stroke-linecap="round"/>`
          : `<path d="M215,256 C215,110 385,110 385,256" fill="none" stroke="${accent}" stroke-width="26" stroke-linecap="round"/>`
      }
      <path d="${body}" fill="url(#${id}-body)"/>
      ${
        electric
          ? `<rect x="225" y="198" width="150" height="26" rx="12" fill="${darken(c, 0.12)}"/>
             <ellipse cx="300" cy="186" rx="26" ry="18" fill="${accent}"/>
             <rect x="118" y="578" width="364" height="46" rx="18" fill="${darken(c, 0.18)}"/>
             <rect x="250" y="590" width="100" height="22" rx="6" fill="#101010"/>
             <text x="300" y="607" text-anchor="middle" font-family="${MONO}" font-weight="bold" font-size="17" fill="#E8B04B">93°C</text>`
          : `<rect x="230" y="236" width="140" height="22" rx="10" fill="${darken(c, 0.14)}"/>
             <circle cx="300" cy="222" r="24" fill="#F7F5F0" stroke="${darken(c, 0.3)}" stroke-width="4"/>
             <line x1="300" y1="222" x2="312" y2="208" stroke="#C2643A" stroke-width="3"/>`
      }`,
  };
}

function scale(id: string, c: string, accent: string, pocket: boolean): Drawing {
  const top = lighten(c, luminance(c) > 0.5 ? 0 : 0.12);
  const mat = lighten(c, luminance(c) > 0.5 ? -0.05 : 0.22);

  if (pocket) {
    return {
      width: 440,
      height: 340,
      detail: [70, 60, 300, 300],
      defs: '',
      body: `
        <polygon points="80,70 360,70 400,250 40,250" fill="${top}"/>
        <polygon points="110,86 330,86 350,170 90,170" fill="${mat}"/>
        <rect x="40" y="248" width="360" height="44" rx="10" fill="${darken(c, 0.2)}"/>
        <rect x="120" y="186" width="200" height="54" rx="8" fill="#080808"/>
        <text x="220" y="225" text-anchor="middle" font-family="${MONO}" font-weight="bold" font-size="32" fill="${accent}">36.2 g</text>
        <circle cx="80" cy="270" r="8" fill="${lighten(c, 0.35)}"/>
        <circle cx="360" cy="270" r="8" fill="${lighten(c, 0.35)}"/>`,
    };
  }

  return {
    width: 640,
    height: 330,
    detail: [140, 120, 360, 360],
    defs: '',
    body: `
      <polygon points="60,90 580,90 620,240 20,240" fill="${top}"/>
      <polygon points="100,104 540,104 566,196 74,196" fill="${mat}"/>
      <rect x="20" y="238" width="600" height="56" rx="12" fill="${darken(c, 0.22)}"/>
      <rect x="190" y="248" width="260" height="38" rx="6" fill="#080808"/>
      <text x="230" y="276" font-family="${MONO}" font-weight="bold" font-size="24" fill="${accent}">18.0g</text>
      <text x="436" y="276" text-anchor="end" font-family="${MONO}" font-weight="bold" font-size="22" fill="${lighten(accent, 0.3)}">2:45</text>
      <circle cx="140" cy="266" r="10" fill="${lighten(c, 0.35)}"/>
      <circle cx="500" cy="266" r="10" fill="${lighten(c, 0.35)}"/>`,
  };
}

// ---------------------------------------------------------------------------
// Gear shots
// ---------------------------------------------------------------------------

// A plain bag of the house espresso, used as a prop in gear photos
const hearth = catalog.find((entry) => entry.slug === 'hearth-espresso-blend')!;

function finishes(entry: CatalogEntry) {
  return (entry.axes.finish ?? []).map((finish) =>
    typeof finish === 'object' ? finish.value : finish
  );
}

function gearShot(entry: CatalogEntry, art: GearArt, shot: GearArt['shots'][number]) {
  const id = `${entry.slug}-${shot}`;
  const draw = drawers[art.drawing];

  if (shot === 'hero' || shot === 'detail') {
    const drawing = draw(`${id}-item`, art.color, art.accent);
    const placed = place(drawing, 600, 1000, 780, 780);
    const gfx = join(
      backdrop(`${id}-bg`, CREAM, SIZE, SIZE),
      shadow(`${id}-sh`, 600, 1000, (drawing.width * placed.scale) / 1.8, 42),
      placed.gfx
    );

    if (shot === 'hero') return svg(SIZE, SIZE, gfx);

    // Zoom into the interesting part of the same drawing
    const [dx, dy, dw, dh] = drawing.detail;
    const side = Math.max(dw, dh) * placed.scale * 1.3;
    const cx = placed.x + (dx + dw / 2) * placed.scale;
    const cy = placed.y + (dy + dh / 2) * placed.scale;

    return svg(SIZE, SIZE, gfx, [cx - side / 2, cy - side / 2, side, side]);
  }

  if (shot === 'alt') {
    // Show the second finish when there is one, otherwise the same item
    // on a coloured backdrop, slightly turned
    const otherFinish = finishes(entry)[1];
    const color = otherFinish ? (FINISH_COLORS[otherFinish] ?? art.color) : art.color;
    const drawing = draw(`${id}-item`, color, art.accent);
    const placed = place(drawing, 600, 1010, 720, 720, otherFinish ? 0 : -5);

    return svg(
      SIZE,
      SIZE,
      join(
        backdrop(`${id}-bg`, art.backdrop, SIZE, SIZE),
        shadow(`${id}-sh`, 600, 1012, (drawing.width * placed.scale) / 1.8, 40),
        placed.gfx,
        {
          defs: '',
          body: scatterBeans(id, 7, [140, 1040, 920, 90], 28, 'Medium'),
        }
      )
    );
  }

  // Scene: the item with a bag of coffee and a mug
  const hearthArt = hearth.art as CoffeeArt;
  const bag = place(coffeeBag(`${id}-bag`, hearth, hearthArt, 'front'), 890, 820, 330, 470, 4);
  const mug = place(drawers.mug(`${id}-mug`, FINISH_COLORS.Oatmeal, WOOD), 860, 1060, 300, 290);
  const item = place(draw(`${id}-item`, art.color, art.accent), 430, 1040, 600, 720);

  return svg(
    SIZE,
    SIZE,
    join(
      { defs: '', body: `<rect width="${SIZE}" height="${SIZE}" fill="${mix(art.backdrop, '#000000', 0.04)}"/>` },
      { defs: '', body: `<rect y="760" width="${SIZE}" height="${SIZE - 760}" fill="${mix(art.backdrop, '#8A6A4A', 0.35)}"/>` },
      shadow(`${id}-sh1`, 890, 822, 170, 26),
      bag.gfx,
      shadow(`${id}-sh2`, 430, 1042, 280, 36),
      item.gfx,
      shadow(`${id}-sh3`, 860, 1062, 160, 24),
      mug.gfx,
      { defs: '', body: scatterBeans(id, 8, [620, 1080, 520, 90], 26, 'Dark') }
    )
  );
}

// ---------------------------------------------------------------------------
// Banners and promo
// ---------------------------------------------------------------------------

function productArt(entry: CatalogEntry, id: string): Drawing {
  return entry.art.type === 'bag'
    ? coffeeBag(id, entry, entry.art, 'front')
    : drawers[entry.art.drawing](id, entry.art.color, entry.art.accent);
}

function banner(entry: CatalogEntry) {
  const b = entry.banner!;
  const width = 1920;
  const height = 720;
  const id = `${entry.slug}-banner`;
  const placed = place(productArt(entry, `${id}-item`), 1440, 660, 640, 560, entry.art.type === 'bag' ? 3 : 0);

  const headline = wrap(b.headline, 20)
    .map(
      (line, i) =>
        `<text x="140" y="${250 + i * 84}" font-family="${SERIF}" font-weight="bold" font-style="italic" font-size="76" fill="${b.ink}">${esc(line)}</text>`
    )
    .join('');
  const lines = wrap(b.headline, 20).length;
  const tagline = wrap(b.tagline, 46)
    .map(
      (line, i) =>
        `<text x="142" y="${250 + lines * 84 + 20 + i * 42}" font-family="${SANS}" font-size="30" fill="${b.ink}" opacity="0.85">${esc(line)}</text>`
    )
    .join('');

  return svg(
    width,
    height,
    join(
      backdrop(`${id}-bg`, b.background, width, height),
      {
        defs: '',
        body: `
          <circle cx="1440" cy="380" r="330" fill="${lighten(b.background, 0.12)}" opacity="0.6"/>
          <text x="142" y="140" font-family="${SANS}" font-weight="600" font-size="24" letter-spacing="8" fill="${b.ink}" opacity="0.8">${esc(BRAND.toUpperCase())}</text>
          ${headline}
          ${tagline}`,
      },
      shadow(`${id}-sh`, 1440, 662, 300, 34),
      placed.gfx
    )
  );
}

function promo() {
  const art = hearth.art as CoffeeArt;
  const placed = place(coffeeBag('promo-bag', hearth, art, 'front'), 300, 370, 260, 330, -4);

  return svg(
    600,
    400,
    join(
      backdrop('promo-bg', '#C2643A', 600, 400),
      {
        defs: '',
        body: `<circle cx="300" cy="210" r="170" fill="#F3EBDD" opacity="0.18"/>`,
      },
      shadow('promo-sh', 300, 372, 150, 18),
      placed.gfx,
      { defs: '', body: scatterBeans('promo', 10, [60, 360, 480, 40], 14, 'Dark') }
    )
  );
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

const placeholders: Record<string, string> = {};

async function addPlaceholder(file: string, publicPath: string) {
  const tiny = await sharp(file)
    .resize(16, 16, { fit: 'inside' })
    .webp({ quality: 50 })
    .toBuffer();
  placeholders[publicPath] = `data:image/webp;base64,${tiny.toString('base64')}`;
}

// Draws the product's banner, unless a photo banner replaced it
async function renderBanner(entry: CatalogEntry) {
  const publicPath = bannerImagePath(entry.slug);
  const marker = path.join(PUBLIC, 'images', 'banners', `${entry.slug}.ai.json`);

  if (existsSync(marker)) {
    await addPlaceholder(path.join(PUBLIC, publicPath), publicPath);
    return;
  }

  await render(banner(entry), publicPath);
}

function hasAiPhotos(slug: string) {
  return existsSync(
    path.join(PUBLIC, 'images', 'products', slug, 'ai-photos.json')
  );
}

async function render(markup: string, publicPath: string, format: 'webp' | 'jpeg' = 'webp') {
  const file = path.join(PUBLIC, publicPath);
  await mkdir(path.dirname(file), { recursive: true });

  const image = sharp(Buffer.from(markup));
  const output =
    format === 'webp'
      ? await image.webp({ quality: 82, effort: 5 }).toBuffer()
      : await image.jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  await writeFile(file, output);

  // A tiny version of the image, inlined as the blur placeholder
  await addPlaceholder(file, publicPath);
}

async function main() {
  const only = process.argv[2];

  if (!only) {
    // Clear old drawings, but keep folders that hold AI photos
    const productsDir = path.join(PUBLIC, 'images', 'products');
    const folders = existsSync(productsDir) ? await readdir(productsDir) : [];

    for (const folder of folders) {
      if (!hasAiPhotos(folder)) {
        await rm(path.join(productsDir, folder), { recursive: true, force: true });
      }
    }
  }

  for (const entry of catalog) {
    if (only && entry.slug !== only) continue;

    const paths = productImagePaths(entry.slug, entry.art.shots.length);
    const art = entry.art;

    if (hasAiPhotos(entry.slug)) {
      for (const publicPath of paths) {
        await addPlaceholder(path.join(PUBLIC, publicPath), publicPath);
      }

      if (entry.banner) {
        await renderBanner(entry);
      }

      console.log(`${entry.slug}: kept ${paths.length} AI photos`);
      continue;
    }

    for (let i = 0; i < paths.length; i++) {
      const markup =
        art.type === 'bag'
          ? coffeeShot(entry, art, art.shots[i])
          : gearShot(entry, art, art.shots[i]);

      await render(markup, paths[i]);
    }

    if (entry.banner) {
      await renderBanner(entry);
    }

    console.log(`${entry.slug}: ${paths.length} images`);
  }

  // Keep a photo promo from generate-ai-photos.ts
  if (!existsSync(path.join(PUBLIC, 'images', 'promo.ai.json'))) {
    await render(promo(), '/images/promo.jpg', 'jpeg');
  }

  if (!only) {
    const sorted = Object.fromEntries(
      Object.entries(placeholders).sort(([a], [b]) => a.localeCompare(b))
    );
    await writeFile(PLACEHOLDERS_FILE, JSON.stringify(sorted, null, 2) + '\n');
    console.log(`Wrote ${Object.keys(sorted).length} placeholders`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
