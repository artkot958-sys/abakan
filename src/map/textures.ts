import type maplibregl from 'maplibre-gl';
import type { AtmosphereMode, MapStyleMode } from '../types/abakan';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function addGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha: number,
  seed = 42
): void {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  let s = seed;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const n = ((s & 0xff) / 255 - 0.5) * 2 * alpha;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function buildTextureImageData(
  id: string,
  atmosphere: AtmosphereMode,
  mode: MapStyleMode
): { width: number; height: number; data: Uint8Array } | null {
  const isNight = atmosphere === 'night' || mode === 'digital';
  const isSunset = atmosphere === 'sunset' && mode !== 'digital';

  if (id === 'tex-ground') {
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#070e1c' : isNight ? '#0c1322' : isSunset ? '#202436' : '#e3e8ef';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, isNight ? 8 : 10, 101);
    ctx.strokeStyle =
      mode === 'digital'
        ? 'rgba(56,189,248,0.08)'
        : isNight
          ? 'rgba(148,163,184,0.05)'
          : 'rgba(100,116,139,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 63, 63);
    ctx.strokeRect(64.5, 64.5, 63, 63);
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-residential') {
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#0b1528' : isNight ? '#111a2d' : isSunset ? '#272b40' : '#d9e0e9';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 10, 202);
    ctx.strokeStyle = isNight ? 'rgba(56,189,248,0.06)' : 'rgba(71,85,105,0.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 128; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-industrial') {
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#0f182d' : isNight ? '#161f33' : isSunset ? '#2c3045' : '#ced6e0';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 14, 303);
    ctx.strokeStyle = isNight ? 'rgba(148,163,184,0.09)' : 'rgba(51,65,85,0.12)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < 128; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-park') {
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#092423' : isNight ? '#0e2b25' : isSunset ? '#1c3b34' : '#bfe3ca';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 10, 404);
    // Stylized botanical canopy spots
    const spots = [
      [20, 22, 11],
      [62, 18, 9],
      [104, 28, 12],
      [40, 62, 13],
      [88, 66, 10],
      [16, 102, 10],
      [68, 106, 12],
      [112, 98, 9],
    ];
    for (const [x, y, r] of spots) {
      ctx.fillStyle = isNight
        ? 'rgba(16,185,129,0.18)'
        : isSunset
          ? 'rgba(45,212,191,0.16)'
          : 'rgba(34,197,94,0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isNight ? 'rgba(52,211,153,0.12)' : 'rgba(22,163,74,0.18)';
      ctx.beginPath();
      ctx.arc(x - 2, y - 2, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-water') {
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#072749' : isNight ? '#0a2544' : isSunset ? '#1b3b66' : '#6cbcf7';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 6, 505);
    ctx.strokeStyle = isNight
      ? 'rgba(56,189,248,0.22)'
      : isSunset
        ? 'rgba(251,146,60,0.22)'
        : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.5;
    for (let y = 12; y < 128; y += 24) {
      ctx.beginPath();
      for (let x = 0; x <= 128; x += 16) {
        const wy = y + Math.sin((x / 128) * Math.PI * 4) * 2.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-asphalt') {
    const [c, ctx] = createCanvas(64, 64);
    ctx.fillStyle = mode === 'digital' ? '#172844' : isNight ? '#1f293b' : isSunset ? '#343c52' : '#535e70';
    ctx.fillRect(0, 0, 64, 64);
    addGrain(ctx, 64, 64, 16, 606);
    const img = ctx.getImageData(0, 0, 64, 64);
    return { width: 64, height: 64, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-asphalt-primary') {
    const [c, ctx] = createCanvas(64, 64);
    ctx.fillStyle = mode === 'digital' ? '#0d3b66' : isNight ? '#283548' : isSunset ? '#3f475f' : '#3a4454';
    ctx.fillRect(0, 0, 64, 64);
    addGrain(ctx, 64, 64, 18, 707);
    const img = ctx.getImageData(0, 0, 64, 64);
    return { width: 64, height: 64, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-cobble') {
    const [c, ctx] = createCanvas(64, 64);
    ctx.fillStyle = isNight ? '#253044' : isSunset ? '#42475c' : '#cbd5e1';
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = isNight ? 'rgba(15,23,42,0.55)' : 'rgba(71,85,105,0.35)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 64; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(64, y);
      ctx.stroke();
      const off = (y / 8) % 2 === 0 ? 0 : 8;
      for (let x = off; x < 64; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 8);
        ctx.stroke();
      }
    }
    addGrain(ctx, 64, 64, 10, 808);
    const img = ctx.getImageData(0, 0, 64, 64);
    return { width: 64, height: 64, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-rail') {
    const [c, ctx] = createCanvas(64, 32);
    ctx.fillStyle = isNight ? '#1a2030' : '#64748b';
    ctx.fillRect(0, 0, 64, 32);
    addGrain(ctx, 64, 32, 20, 909);
    // Sleepers / ties
    ctx.fillStyle = isNight ? '#334155' : '#475569';
    for (let x = 2; x < 64; x += 10) {
      ctx.fillRect(x, 3, 5, 26);
    }
    // Twin steel rails
    ctx.fillStyle = isNight ? '#f43f5e' : '#e2e8f0';
    ctx.fillRect(0, 8, 64, 3);
    ctx.fillRect(0, 21, 64, 3);
    const img = ctx.getImageData(0, 0, 64, 32);
    return { width: 64, height: 32, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-building-low') {
    // Brick / stone low-rise cottages & 1-4 floor buildings
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#172742' : isNight ? '#243247' : isSunset ? '#5e4c5c' : '#e5d6c5';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 12, 111);

    // Subtle masonry lines
    ctx.strokeStyle = isNight ? 'rgba(15,23,42,0.35)' : 'rgba(120,90,65,0.16)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 128; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }

    // Tidy windows
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const lit = (r * 3 + col * 5) % 3 === 0;
        ctx.fillStyle =
          mode === 'digital'
            ? lit
              ? '#38bdf8'
              : '#0f172a'
            : isNight
              ? lit
                ? '#fbbf24'
                : '#0f172a'
              : isSunset
                ? lit
                  ? '#fdba74'
                  : '#273043'
                : '#475569';
        ctx.fillRect(col * 32 + 9, r * 32 + 8, 14, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(col * 32 + 9, r * 32 + 8, 3, 16);
      }
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-building-mid') {
    // 5-9 story residential blocks (panel/concrete cladding + windows)
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#1c3563' : isNight ? '#28364c' : isSunset ? '#4f5770' : '#d5dde7';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 10, 222);

    // Panel grid seams
    ctx.strokeStyle = isNight ? 'rgba(2,6,23,0.45)' : 'rgba(100,116,139,0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 128; i += 32) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
    }

    // 4x8 window bays
    for (let r = 0; r < 6; r++) {
      for (let col = 0; col < 6; col++) {
        const lit = (r * 7 + col * 11) % 4 === 0;
        const x = col * 21 + 4;
        const y = r * 21 + 4;
        ctx.fillStyle =
          mode === 'digital'
            ? lit
              ? '#38bdf8'
              : '#0b162a'
            : isNight
              ? lit
                ? '#fde68a'
                : '#0f172a'
              : isSunset
                ? lit
                  ? '#fb923c'
                  : '#1e293b'
                : '#334155';
        ctx.fillRect(x, y, 13, 12);
        ctx.fillStyle = 'rgba(186,230,253,0.28)';
        ctx.fillRect(x, y, 4, 12);
      }
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  if (id === 'tex-building-high') {
    // High-rise glass & steel tower facade
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = mode === 'digital' ? '#0e4a80' : isNight ? '#172b47' : isSunset ? '#3b4a6b' : '#7ea8d1';
    ctx.fillRect(0, 0, 128, 128);
    addGrain(ctx, 128, 128, 8, 333);

    // Curtain wall steel mullions & glass reflections
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        const lit = (r * 5 + col * 9) % 3 === 0;
        const x = col * 16 + 2;
        const y = r * 16 + 2;
        ctx.fillStyle =
          mode === 'digital'
            ? lit
              ? '#7dd3fc'
              : '#082647'
            : isNight
              ? lit
                ? '#bae6fd'
                : '#0c192c'
              : isSunset
                ? lit
                  ? '#fdba74'
                  : '#1e3a5f'
                : lit
                  ? '#bae6fd'
                  : '#38bdf8';
        ctx.fillRect(x, y, 12, 11);
      }
      // Floor spandrel band
      ctx.fillStyle = isNight ? 'rgba(2,6,23,0.6)' : 'rgba(30,41,59,0.35)';
      ctx.fillRect(0, r * 16 + 13, 128, 3);
    }
    const img = ctx.getImageData(0, 0, 128, 128);
    return { width: 128, height: 128, data: new Uint8Array(img.data.buffer) };
  }

  return null;
}

export const ALL_TEXTURE_IDS = [
  'tex-ground',
  'tex-residential',
  'tex-industrial',
  'tex-park',
  'tex-water',
  'tex-asphalt',
  'tex-asphalt-primary',
  'tex-cobble',
  'tex-rail',
  'tex-building-low',
  'tex-building-mid',
  'tex-building-high',
] as const;

export function registerMapTextures(
  map: maplibregl.Map,
  atmosphere: AtmosphereMode,
  mode: MapStyleMode
): void {
  for (const id of ALL_TEXTURE_IDS) {
    const imgData = buildTextureImageData(id, atmosphere, mode);
    if (!imgData) continue;
    if (map.hasImage(id)) {
      map.updateImage(id, imgData);
    } else {
      map.addImage(id, imgData, { pixelRatio: 1 });
    }
  }
}

export function registerSingleMissingTexture(
  map: maplibregl.Map,
  id: string,
  atmosphere: AtmosphereMode,
  mode: MapStyleMode
): void {
  const imgData = buildTextureImageData(id, atmosphere, mode);
  if (imgData && !map.hasImage(id)) {
    map.addImage(id, imgData, { pixelRatio: 1 });
  }
}
