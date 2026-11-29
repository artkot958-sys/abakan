import * as THREE from 'three';
import maplibregl from 'maplibre-gl';
import { ABAKAN_CENTER } from '../data/abakanGeo';
import type { AtmosphereMode } from '../types/abakan';

export type BuildingCategory = 'shop' | 'hotel' | 'apartment' | 'house' | 'civic' | 'industrial';

export interface OsmBuildingData {
  id: number;
  coords: [number, number][];
  height: number;
  floors: number;
  category: BuildingCategory;
  name?: string;
  address?: string;
  shopType?: string;
  roofTint?: 'terracotta' | 'slate' | 'emerald';
}

interface GeomBuffers {
  positions: number[];
  normals: number[];
  uvs: number[];
}

function createEmptyBuffers(): GeomBuffers {
  return { positions: [], normals: [], uvs: [] };
}

function buffersToGeometry(buf: GeomBuffers): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(buf.positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(buf.normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uvs, 2));
  return geom;
}

function pushTriangle(
  buf: GeomBuffers,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  nx: number,
  ny: number,
  nz: number,
  ua: number,
  va: number,
  ub: number,
  vb: number,
  uc: number,
  vc: number
): void {
  buf.positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  buf.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  buf.uvs.push(ua, va, ub, vb, uc, vc);
}

function pushQuad(
  buf: GeomBuffers,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  dx: number,
  dy: number,
  dz: number,
  nx: number,
  ny: number,
  nz: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number
): void {
  pushTriangle(buf, ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, u0, v0, u1, v0, u1, v1);
  pushTriangle(buf, ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz, u0, v0, u1, v1, u0, v1);
}

function addBox(
  buf: GeomBuffers,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  uvScale = 4
): void {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const y0 = cy;
  const y1 = cy + h;
  const z0 = cz - d / 2;
  const z1 = cz + d / 2;

  pushQuad(buf, x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1, 0, 0, w / uvScale, h / uvScale);
  pushQuad(buf, x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0, 0, 0, -1, 0, 0, w / uvScale, h / uvScale);
  pushQuad(buf, x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1, 1, 0, 0, 0, 0, d / uvScale, h / uvScale);
  pushQuad(buf, x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, -1, 0, 0, 0, 0, d / uvScale, h / uvScale);
  pushQuad(buf, x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, 0, 1, 0, 0, 0, w / uvScale, d / uvScale);
}

function makeFacadeTexture(
  wallHex: string,
  panelLineHex: string,
  windowHex: string,
  litHex: string,
  cols: number,
  rows: number,
  seed: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const gx = (i * 97 + seed * 31) % size;
    const gy = (i * 53 + seed * 17) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.045)';
    ctx.fillRect(gx, gy, 10, 4);
  }

  ctx.strokeStyle = panelLineHex;
  ctx.lineWidth = 2;
  const cw = size / cols;
  const rh = size / rows;
  for (let i = 0; i <= rows; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * rh);
    ctx.lineTo(size, i * rh);
    ctx.stroke();
  }
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= cols; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cw, 0);
    ctx.lineTo(i * cw, size);
    ctx.stroke();
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (r * 19 + c * 37 + seed * 11) % 13;
      const isLit = h === 0 || h === 5;
      const hasCurtain = h % 3 === 0;
      const wx = c * cw + cw * 0.2;
      const wy = r * rh + rh * 0.2;
      const ww = cw * 0.6;
      const wh = rh * 0.58;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

      ctx.fillStyle = 'rgba(241, 245, 249, 0.68)';
      ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);

      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (isLit) {
        g.addColorStop(0, litHex);
        g.addColorStop(1, '#b45309');
      } else {
        g.addColorStop(0, '#38bdf8');
        g.addColorStop(0.35, windowHex);
        g.addColorStop(1, '#0f172a');
      }
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);

      if (!isLit && hasCurtain) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
        ctx.fillRect(wx, wy, ww, wh * 0.34);
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + ww * 0.45, wy);
      ctx.lineTo(wx, wy + wh * 0.65);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.fillRect(wx + ww * 0.48, wy, 2.5, wh);
      ctx.fillRect(wx, wy + wh * 0.32, ww, 2);

      ctx.fillStyle = 'rgba(203, 213, 225, 0.75)';
      ctx.fillRect(wx - 3, wy + wh + 1, ww + 6, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShopfrontTexture(isNight: boolean, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isNight ? '#1e293b' : '#f1f5f9';
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 28);

  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 26, 256, 4);

  for (let i = 0; i < 4; i++) {
    const x = i * 64 + 6;
    const grad = ctx.createLinearGradient(x, 36, x, 118);
    grad.addColorStop(0, isNight ? '#fef08a' : '#7dd3fc');
    grad.addColorStop(1, isNight ? '#d97706' : '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 36, 52, 84);

    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(x + 6, 36, 8, 84);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoofTexture(baseHex: string, lineHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  for (let x = 0; x < 128; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  for (let y = 0; y < 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function cleanPolygonRing(raw: [number, number][]): [number, number][] {
  const dedup: [number, number][] = [];
  for (const p of raw) {
    if (dedup.length === 0) {
      dedup.push(p);
    } else {
      const prev = dedup[dedup.length - 1];
      if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.35) {
        dedup.push(p);
      }
    }
  }
  if (dedup.length >= 2) {
    const first = dedup[0];
    const last = dedup[dedup.length - 1];
    if (Math.hypot(last[0] - first[0], last[1] - first[1]) <= 0.35) {
      dedup.pop();
    }
  }
  if (dedup.length < 3) return [];

  // Strip near-collinear spikes so triangulateShape never produces crooked slivers
  const clean: [number, number][] = [];
  const n = dedup.length;
  for (let i = 0; i < n; i++) {
    const [px, pz] = dedup[(i - 1 + n) % n];
    const [cx, cz] = dedup[i];
    const [nx, nz] = dedup[(i + 1) % n];
    const v1x = cx - px;
    const v1z = cz - pz;
    const v2x = nx - cx;
    const v2z = nz - cz;
    const l1 = Math.hypot(v1x, v1z);
    const l2 = Math.hypot(v2x, v2z);
    if (l1 < 0.25 || l2 < 0.25) continue;
    const sinAngle = Math.abs(v1x * v2z - v1z * v2x) / (l1 * l2);
    if (sinAngle > 0.04) {
      clean.push([cx, cz]);
    }
  }
  return clean.length >= 3 ? clean : dedup;
}

export class ThreeCityBuilder {
  private originMerc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
  private scale = this.originMerc.meterInMercatorCoordinateUnits();

  private matAptCream!: THREE.MeshStandardMaterial;
  private matAptCoral!: THREE.MeshStandardMaterial;
  private matAptSky!: THREE.MeshStandardMaterial;
  private matAptMint!: THREE.MeshStandardMaterial;

  private matTowerWall!: THREE.MeshStandardMaterial;
  private matHouseWall!: THREE.MeshStandardMaterial;
  private matCivicWall!: THREE.MeshStandardMaterial;
  private matIndustrialWall!: THREE.MeshStandardMaterial;

  private matShopWall!: THREE.MeshStandardMaterial;
  private matShopfront!: THREE.MeshStandardMaterial;
  private matAwningCoral!: THREE.MeshStandardMaterial;
  private matAwningAmber!: THREE.MeshStandardMaterial;

  private matHotelWall!: THREE.MeshStandardMaterial;
  private matHotelLobby!: THREE.MeshStandardMaterial;
  private matHotelCrownGold!: THREE.MeshStandardMaterial;

  private matFlatRoof!: THREE.MeshStandardMaterial;
  private matGoogleRoofAtlas!: THREE.MeshStandardMaterial;
  private matHvac!: THREE.MeshStandardMaterial;

  // Single Abakan-wide Google Satellite roof atlas (z=15, covering 91.37..91.52 E, 53.69..53.76 N)
  private readonly atlasZoom = 15;
  private readonly atlasMinTx = 24704;
  private readonly atlasMaxTx = 24717;
  private readonly atlasMinTy = 10549;
  private readonly atlasMaxTy = 10559;
  private atlasTex!: THREE.CanvasTexture;
  private onTextureLoaded?: () => void;

  constructor(atmosphere: AtmosphereMode, onTextureLoaded?: () => void) {
    this.onTextureLoaded = onTextureLoaded;
    this.initGoogleRoofAtlas();
    this.initMaterials(atmosphere);
  }

  private initGoogleRoofAtlas(): void {
    const cols = this.atlasMaxTx - this.atlasMinTx + 1;
    const rows = this.atlasMaxTy - this.atlasMinTy + 1;
    const tilePx = 128; // 14*128 = 1792 x 11*128 = 1408 (single fast GPU texture!)
    const canvas = document.createElement('canvas');
    canvas.width = cols * tilePx;
    canvas.height = rows * tilePx;
    const ctx = canvas.getContext('2d')!;

    // Clean slate-roof base before satellite tiles finish streaming
    ctx.fillStyle = '#5c6674';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.atlasTex = new THREE.CanvasTexture(canvas);
    this.atlasTex.wrapS = THREE.ClampToEdgeWrapping;
    this.atlasTex.wrapT = THREE.ClampToEdgeWrapping;
    this.atlasTex.colorSpace = THREE.SRGBColorSpace;
    this.atlasTex.anisotropy = 8;

    for (let ty = this.atlasMinTy; ty <= this.atlasMaxTy; ty++) {
      for (let tx = this.atlasMinTx; tx <= this.atlasMaxTx; tx++) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const sub = (tx + ty) & 3;
        img.src = `https://mt${sub}.google.com/vt/lyrs=s&hl=ru&x=${tx}&y=${ty}&z=${this.atlasZoom}`;
        const dx = (tx - this.atlasMinTx) * tilePx;
        const dy = (ty - this.atlasMinTy) * tilePx;
        img.onload = () => {
          ctx.drawImage(img, dx, dy, tilePx, tilePx);
          this.atlasTex.needsUpdate = true;
          this.onTextureLoaded?.();
        };
      }
    }
  }

  private localToAtlasUV(px: number, pz: number): [number, number] {
    const n = 1 << this.atlasZoom;
    const fx = (this.originMerc.x + px * this.scale) * n;
    const fy = (this.originMerc.y - pz * this.scale) * n;
    const cols = this.atlasMaxTx - this.atlasMinTx + 1;
    const rows = this.atlasMaxTy - this.atlasMinTy + 1;
    const u = (fx - this.atlasMinTx) / cols;
    const v = 1 - (fy - this.atlasMinTy) / rows;
    return [Math.max(0.001, Math.min(0.999, u)), Math.max(0.001, Math.min(0.999, v))];
  }

  initMaterials(atmosphere: AtmosphereMode): void {
    const isNight = atmosphere === 'night';
    const isSunset = atmosphere === 'sunset';
    const litColor = isNight ? '#fbbf24' : isSunset ? '#fdba74' : '#fef08a';
    const winColor = isNight ? '#0f172a' : isSunset ? '#1e293b' : '#334155';

    const makeMat = (tex: THREE.CanvasTexture, rough = 0.72, metal = 0.08) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: rough,
        metalness: metal,
        side: THREE.DoubleSide,
      });

    this.matAptCream = makeMat(
      makeFacadeTexture(isNight ? '#423b31' : '#f3e5cf', 'rgba(120,90,60,0.22)', winColor, litColor, 4, 4, 1)
    );
    this.matAptCoral = makeMat(
      makeFacadeTexture(isNight ? '#4b2d2c' : '#e89983', 'rgba(120,50,40,0.22)', winColor, litColor, 4, 4, 2)
    );
    this.matAptSky = makeMat(
      makeFacadeTexture(isNight ? '#243b55' : '#93c5fd', 'rgba(30,64,115,0.22)', winColor, litColor, 4, 4, 5)
    );
    this.matAptMint = makeMat(
      makeFacadeTexture(isNight ? '#213e3b' : '#a7d7c5', 'rgba(20,80,70,0.2)', winColor, litColor, 4, 4, 9)
    );

    this.matTowerWall = makeMat(
      makeFacadeTexture(
        isNight ? '#1e3a5f' : '#60a5fa',
        'rgba(30,41,59,0.35)',
        isNight ? '#0c192c' : '#1e3a8a',
        isNight ? '#7dd3fc' : '#e0f2fe',
        5,
        5,
        3
      ),
      0.35,
      0.4
    );

    this.matHouseWall = makeMat(
      makeFacadeTexture(isNight ? '#463730' : '#f7e1c6', 'rgba(120,85,60,0.22)', winColor, litColor, 3, 3, 7),
      0.8,
      0.04
    );

    this.matCivicWall = makeMat(
      makeFacadeTexture(isNight ? '#2e3c52' : '#e2e8f0', 'rgba(71,85,105,0.25)', winColor, litColor, 4, 4, 11),
      0.55,
      0.15
    );

    this.matIndustrialWall = makeMat(
      makeFacadeTexture(isNight ? '#28303d' : '#94a3b8', 'rgba(51,65,85,0.35)', '#1e293b', '#fcd34d', 4, 2, 13),
      0.78,
      0.25
    );

    this.matShopWall = makeMat(
      makeFacadeTexture(isNight ? '#5c2d1f' : '#fed7aa', 'rgba(194,65,12,0.28)', '#1e293b', '#fef08a', 4, 3, 15),
      0.62,
      0.12
    );
    this.matShopfront = makeMat(
      makeShopfrontTexture(isNight, isNight ? '#ea580c' : '#fb923c'),
      0.3,
      0.35
    );
    this.matAwningCoral = new THREE.MeshStandardMaterial({
      color: isNight ? 0xc2410c : 0xf97316,
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    this.matAwningAmber = new THREE.MeshStandardMaterial({
      color: isNight ? 0xb45309 : 0xf59e0b,
      roughness: 0.45,
      side: THREE.DoubleSide,
    });

    this.matHotelWall = makeMat(
      makeFacadeTexture(isNight ? '#3b1d5e' : '#a855f7', 'rgba(250,204,21,0.35)', '#1e1b4b', '#fde047', 5, 4, 17),
      0.38,
      0.32
    );
    this.matHotelLobby = makeMat(
      makeShopfrontTexture(isNight, isNight ? '#7e22ce' : '#9333ea'),
      0.28,
      0.4
    );
    this.matHotelCrownGold = new THREE.MeshStandardMaterial({
      color: isNight ? 0xeab308 : 0xfacc15,
      roughness: 0.3,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });

    this.matFlatRoof = makeMat(
      makeRoofTexture(isNight ? '#1e293b' : '#64748b', 'rgba(15,23,42,0.22)'),
      0.86,
      0.06
    );

    this.matGoogleRoofAtlas = new THREE.MeshStandardMaterial({
      map: this.atlasTex,
      color: isNight ? 0x64748b : isSunset ? 0xffd7ba : 0xffffff,
      roughness: 0.78,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });

    this.matHvac = new THREE.MeshStandardMaterial({
      color: isNight ? 0x475569 : 0xcbd5e1,
      roughness: 0.5,
      metalness: 0.4,
      side: THREE.DoubleSide,
    });
  }

  private toLocalMeters(lng: number, lat: number): [number, number] {
    const mc = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    const px = (mc.x - this.originMerc.x) / this.scale;
    const pz = -(mc.y - this.originMerc.y) / this.scale;
    return [px, pz];
  }

  buildCityGroup(
    buildings: OsmBuildingData[],
    getAltitude: (lng: number, lat: number) => number
  ): THREE.Group {
    const group = new THREE.Group();

    const bufAptCream = createEmptyBuffers();
    const bufAptCoral = createEmptyBuffers();
    const bufAptSky = createEmptyBuffers();
    const bufAptMint = createEmptyBuffers();
    const bufTower = createEmptyBuffers();
    const bufHouse = createEmptyBuffers();
    const bufCivic = createEmptyBuffers();
    const bufInd = createEmptyBuffers();
    const bufShopWall = createEmptyBuffers();
    const bufShopfront = createEmptyBuffers();
    const bufAwningCoral = createEmptyBuffers();
    const bufAwningAmber = createEmptyBuffers();
    const bufHotelWall = createEmptyBuffers();
    const bufHotelLobby = createEmptyBuffers();
    const bufHotelGold = createEmptyBuffers();
    const bufFlatRoof = createEmptyBuffers();
    const bufGoogleRoof = createEmptyBuffers();
    const bufHvac = createEmptyBuffers();

    const aptBuffers = [bufAptCream, bufAptCoral, bufAptSky, bufAptMint];

    for (const b of buildings) {
      if (b.coords.length < 4) continue;

      const mapped = b.coords.map(([lng, lat]) => this.toLocalMeters(lng, lat));
      const rawPts = cleanPolygonRing(mapped);
      if (rawPts.length < 3) continue;

      let area2 = 0;
      for (let i = 0; i < rawPts.length; i++) {
        const [x1, z1] = rawPts[i];
        const [x2, z2] = rawPts[(i + 1) % rawPts.length];
        area2 += x1 * z2 - x2 * z1;
      }
      if (Math.abs(area2) < 8) continue;

      const pts = area2 < 0 ? [...rawPts].reverse() : rawPts;

      let cx = 0;
      let cz = 0;
      let avgLng = 0;
      let avgLat = 0;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i];
        cx += x;
        cz += z;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
      for (let i = 0; i < b.coords.length - 1; i++) {
        avgLng += b.coords[i][0];
        avgLat += b.coords[i][1];
      }
      cx /= pts.length;
      cz /= pts.length;
      avgLng /= b.coords.length - 1;
      avgLat /= b.coords.length - 1;

      const centerElev = getAltitude(avgLng, avgLat);
      let minElev = centerElev;
      let maxElev = centerElev;
      const stepIdx = Math.max(1, Math.floor((b.coords.length - 1) / 4));
      for (let i = 0; i < b.coords.length - 1; i += stepIdx) {
        const e = getAltitude(b.coords[i][0], b.coords[i][1]);
        if (e < minElev) minElev = e;
        if (e > maxElev) maxElev = e;
      }

      const h = b.height;
      const yBase = maxElev;
      const yFloor = minElev - 3.5;

      // Private house with pitched roof using Google Maps satellite roof atlas
      if (b.category === 'house' && h <= 10.5 && pts.length <= 12) {
        const wallH = Math.max(3.2, h * 0.72);
        const ridgeH = wallH + 2.4;
        const [uc, vc] = this.localToAtlasUV(cx, cz);

        for (let i = 0; i < pts.length; i++) {
          const [ax, az] = pts[i];
          const [bx, bz] = pts[(i + 1) % pts.length];
          const dx = bx - ax;
          const dz = bz - az;
          const len = Math.hypot(dx, dz);
          if (len < 0.35) continue;
          const nx = -dz / len;
          const nz = dx / len;

          pushQuad(
            bufHouse,
            ax,
            yFloor,
            az,
            bx,
            yFloor,
            bz,
            bx,
            yBase + wallH,
            bz,
            ax,
            yBase + wallH,
            az,
            nx,
            0,
            nz,
            0,
            0,
            len / 11,
            (wallH + 3.5) / 11
          );

          const [ua, va] = this.localToAtlasUV(ax, az);
          const [ub, vb] = this.localToAtlasUV(bx, bz);
          const rnx = (wallH - ridgeH) * (bz - az);
          const rny = len * 2.4;
          const rnz = -(wallH - ridgeH) * (bx - ax);
          const rLen = Math.hypot(rnx, rny, rnz) || 1;
          pushTriangle(
            bufGoogleRoof,
            ax,
            yBase + wallH,
            az,
            bx,
            yBase + wallH,
            bz,
            cx,
            yBase + ridgeH,
            cz,
            rnx / rLen,
            rny / rLen,
            rnz / rLen,
            ua,
            va,
            ub,
            vb,
            uc,
            vc
          );
        }
        continue;
      }

      const isHotel = b.category === 'hotel';
      const isShop = b.category === 'shop';
      const hasGroundRetail =
        isShop || isHotel || (b.category === 'apartment' && h >= 14 && b.id % 4 === 0);
      const shopH = hasGroundRetail ? Math.min(4.4, h * 0.65) : 0;

      const upperWallBuf = isHotel
        ? bufHotelWall
        : isShop
          ? bufShopWall
          : b.category === 'industrial'
            ? bufInd
            : b.category === 'civic'
              ? bufCivic
              : h >= 26
                ? bufTower
                : aptBuffers[Math.abs(b.id) % aptBuffers.length];

      const groundBuf = isHotel ? bufHotelLobby : bufShopfront;
      const awningBuf = b.id % 2 === 0 ? bufAwningCoral : bufAwningAmber;

      for (let i = 0; i < pts.length; i++) {
        const [ax, az] = pts[i];
        const [bx, bz] = pts[(i + 1) % pts.length];
        const dx = bx - ax;
        const dz = bz - az;
        const len = Math.hypot(dx, dz);
        if (len < 0.35) continue;
        const nx = -dz / len;
        const nz = dx / len;

        if (hasGroundRetail) {
          pushQuad(
            groundBuf,
            ax,
            yFloor,
            az,
            bx,
            yFloor,
            bz,
            bx,
            yBase + shopH,
            bz,
            ax,
            yBase + shopH,
            az,
            nx,
            0,
            nz,
            0,
            0,
            len / 10,
            1
          );

          if (isShop || isHotel) {
            const ox = nx * 0.5;
            const oz = nz * 0.5;
            pushQuad(
              isHotel ? bufHotelGold : awningBuf,
              ax + ox,
              yBase + shopH - 0.5,
              az + oz,
              bx + ox,
              yBase + shopH - 0.5,
              bz + oz,
              bx + ox,
              yBase + shopH + 0.4,
              bz + oz,
              ax + ox,
              yBase + shopH + 0.4,
              az + oz,
              nx,
              0,
              nz,
              0,
              0,
              1,
              1
            );
          }
        }

        if (h > shopH + 0.3) {
          const wallLow = hasGroundRetail ? yBase + shopH : yFloor;
          const wallTop = yBase + h;
          const wallSpan = wallTop - wallLow;
          pushQuad(
            upperWallBuf,
            ax,
            wallLow,
            az,
            bx,
            wallLow,
            bz,
            bx,
            wallTop,
            bz,
            ax,
            wallTop,
            az,
            nx,
            0,
            nz,
            0,
            0,
            len / 12,
            wallSpan / 12
          );
        }

        if (h >= 6) {
          pushQuad(
            isHotel ? bufHotelGold : bufFlatRoof,
            ax,
            yBase + h,
            az,
            bx,
            yBase + h,
            bz,
            bx,
            yBase + h + (isHotel ? 1.0 : 0.55),
            bz,
            ax,
            yBase + h + (isHotel ? 1.0 : 0.55),
            az,
            nx,
            0,
            nz,
            0,
            0,
            len / 8,
            0.25
          );
        }
      }

      // Roof cap mapped onto the shared Abakan Google Maps satellite atlas
      const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
      const tris = THREE.ShapeUtils.triangulateShape(contour, []);
      for (const [i0, i1, i2] of tris) {
        const [x0, z0] = pts[i0];
        const [x1, z1] = pts[i1];
        const [x2, z2] = pts[i2];
        const triArea = Math.abs((x1 - x0) * (z2 - z0) - (x2 - x0) * (z1 - z0));
        if (triArea < 0.1) continue;
        const [u0, v0] = this.localToAtlasUV(x0, z0);
        const [u1, v1] = this.localToAtlasUV(x1, z1);
        const [u2, v2] = this.localToAtlasUV(x2, z2);
        pushTriangle(
          bufGoogleRoof,
          x0,
          yBase + h + 0.04,
          z0,
          x1,
          yBase + h + 0.04,
          z1,
          x2,
          yBase + h + 0.04,
          z2,
          0,
          1,
          0,
          u0,
          v0,
          u1,
          v1,
          u2,
          v2
        );
      }

      const spanX = maxX - minX;
      const spanZ = maxZ - minZ;
      if (isHotel && spanX > 7 && spanZ > 7) {
        addBox(bufHotelGold, cx, yBase + h, cz, Math.min(6, spanX * 0.3), 2.5, Math.min(5, spanZ * 0.3));
      } else if (h >= 12 && spanX > 8 && spanZ > 8) {
        addBox(bufHvac, cx, yBase + h, cz, Math.min(5, spanX * 0.25), 2.1, Math.min(4, spanZ * 0.25));
      } else if (isShop && spanX > 10 && spanZ > 10) {
        addBox(bufHvac, cx - 2.5, yBase + h, cz, 2.2, 1.3, 2.2);
        addBox(bufHvac, cx + 2.5, yBase + h, cz, 2.2, 1.3, 2.2);
      }
    }

    const addMesh = (buf: GeomBuffers, mat: THREE.Material) => {
      if (buf.positions.length === 0) return;
      const mesh = new THREE.Mesh(buffersToGeometry(buf), mat);
      mesh.frustumCulled = false;
      group.add(mesh);
    };

    addMesh(bufAptCream, this.matAptCream);
    addMesh(bufAptCoral, this.matAptCoral);
    addMesh(bufAptSky, this.matAptSky);
    addMesh(bufAptMint, this.matAptMint);
    addMesh(bufTower, this.matTowerWall);
    addMesh(bufHouse, this.matHouseWall);
    addMesh(bufCivic, this.matCivicWall);
    addMesh(bufInd, this.matIndustrialWall);
    addMesh(bufShopWall, this.matShopWall);
    addMesh(bufShopfront, this.matShopfront);
    addMesh(bufAwningCoral, this.matAwningCoral);
    addMesh(bufAwningAmber, this.matAwningAmber);
    addMesh(bufHotelWall, this.matHotelWall);
    addMesh(bufHotelLobby, this.matHotelLobby);
    addMesh(bufHotelGold, this.matHotelCrownGold);
    addMesh(bufFlatRoof, this.matFlatRoof);
    addMesh(bufGoogleRoof, this.matGoogleRoofAtlas);
    addMesh(bufHvac, this.matHvac);

    // Pure-meter group (64-bit matrix multiplication happens in AbakanThreeLayer.render)
    return group;
  }

  buildTreesGroup(getAltitude: (lng: number, lat: number) => number): THREE.Group {
    const group = new THREE.Group();
    const bufTrunks = createEmptyBuffers();
    const bufPines = createEmptyBuffers();
    const bufBirches = createEmptyBuffers();

    const treeZones = [
      { lngMin: 91.425, lngMax: 91.436, latMin: 53.7395, latMax: 53.7438, step: 0.00075 },
      { lngMin: 91.425, lngMax: 91.44, latMin: 53.7232, latMax: 53.7265, step: 0.00075 },
      { lngMin: 91.441, lngMax: 91.448, latMin: 53.7202, latMax: 53.7248, step: 0.00085 },
      { lngMin: 91.474, lngMax: 91.492, latMin: 53.711, latMax: 53.724, step: 0.0012 },
    ];

    let idx = 0;
    for (const z of treeZones) {
      for (let lng = z.lngMin; lng <= z.lngMax; lng += z.step) {
        for (let lat = z.latMin; lat <= z.latMax; lat += z.step * 0.72) {
          idx++;
          if (idx % 3 === 0) continue;
          const jLng = lng + ((idx * 17) % 10 - 5) * 0.00004;
          const jLat = lat + ((idx * 31) % 10 - 5) * 0.00003;
          const [px, pz] = this.toLocalMeters(jLng, jLat);
          const py = getAltitude(jLng, jLat);

          addBox(bufTrunks, px, py - 1.5, pz, 0.55, 4.7, 0.55, 2);
          if (idx % 2 === 0) {
            addBox(bufPines, px, py + 2.8, pz, 3.4, 3.2, 3.4, 4);
            addBox(bufPines, px, py + 5.6, pz, 2.2, 2.8, 2.2, 4);
          } else {
            addBox(bufBirches, px, py + 3.0, pz, 3.6, 3.6, 3.6, 4);
          }
        }
      }
    }

    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5c4033,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const pineMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const birchMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });

    if (bufTrunks.positions.length > 0) {
      const m = new THREE.Mesh(buffersToGeometry(bufTrunks), trunkMat);
      m.frustumCulled = false;
      group.add(m);
    }
    if (bufPines.positions.length > 0) {
      const m = new THREE.Mesh(buffersToGeometry(bufPines), pineMat);
      m.frustumCulled = false;
      group.add(m);
    }
    if (bufBirches.positions.length > 0) {
      const m = new THREE.Mesh(buffersToGeometry(bufBirches), birchMat);
      m.frustumCulled = false;
      group.add(m);
    }

    return group;
  }
}
