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
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = panelLineHex;
  ctx.lineWidth = 2;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let i = 0; i <= rows; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * rh);
    ctx.lineTo(256, i * rh);
    ctx.stroke();
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = (r * 7 + c * 13 + seed) % 5 === 0;
      const wx = c * cw + cw * 0.22;
      const wy = r * rh + rh * 0.22;
      const ww = cw * 0.56;
      const wh = rh * 0.58;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      ctx.fillStyle = lit ? litHex : windowHex;
      ctx.fillRect(wx, wy, ww, wh);

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(wx, wy, ww * 0.28, wh);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(wx + ww * 0.48, wy, 1.5, wh);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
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

export class ThreeCityBuilder {
  private originMerc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
  private scale = this.originMerc.meterInMercatorCoordinateUnits();

  // Colorful residential palettes
  private matAptCream!: THREE.MeshStandardMaterial;
  private matAptCoral!: THREE.MeshStandardMaterial;
  private matAptSky!: THREE.MeshStandardMaterial;
  private matAptMint!: THREE.MeshStandardMaterial;

  private matTowerWall!: THREE.MeshStandardMaterial;
  private matHouseWall!: THREE.MeshStandardMaterial;
  private matCivicWall!: THREE.MeshStandardMaterial;
  private matIndustrialWall!: THREE.MeshStandardMaterial;

  // Distinct Shop & Hotel materials
  private matShopWall!: THREE.MeshStandardMaterial;
  private matShopfront!: THREE.MeshStandardMaterial;
  private matAwningCoral!: THREE.MeshStandardMaterial;
  private matAwningAmber!: THREE.MeshStandardMaterial;

  private matHotelWall!: THREE.MeshStandardMaterial;
  private matHotelLobby!: THREE.MeshStandardMaterial;
  private matHotelCrownGold!: THREE.MeshStandardMaterial;

  // Roofs & details
  private matFlatRoof!: THREE.MeshStandardMaterial;
  private matRoofTerra!: THREE.MeshStandardMaterial;
  private matRoofEmerald!: THREE.MeshStandardMaterial;
  private matRoofBlue!: THREE.MeshStandardMaterial;
  private matHvac!: THREE.MeshStandardMaterial;

  constructor(atmosphere: AtmosphereMode) {
    this.initMaterials(atmosphere);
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

    // 4 Colorful residential apartment styles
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
      makeRoofTexture(isNight ? '#28354a' : '#7890a8', 'rgba(30,41,59,0.28)'),
      0.65,
      0.3
    );

    // Shops & Malls (warm orange-coral & bright glass storefronts)
    this.matShopWall = makeMat(
      makeFacadeTexture(isNight ? '#4a2c20' : '#fdba74', 'rgba(154,52,18,0.25)', winColor, '#fef08a', 4, 3, 13),
      0.55,
      0.15
    );
    this.matShopfront = new THREE.MeshStandardMaterial({
      map: makeShopfrontTexture(isNight, '#ea580c'),
      emissive: new THREE.Color(isNight ? 0xf59e0b : 0x0284c7),
      emissiveIntensity: isNight ? 0.65 : 0.18,
      roughness: 0.25,
      metalness: 0.35,
      side: THREE.DoubleSide,
    });
    this.matAwningCoral = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    this.matAwningAmber = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.45,
      side: THREE.DoubleSide,
    });

    // Hotels (prestigious royal violet & gold crown!)
    this.matHotelWall = makeMat(
      makeFacadeTexture(isNight ? '#312054' : '#8b5cf6', 'rgba(76,29,149,0.3)', '#1e1b4b', '#fde047', 4, 4, 17),
      0.42,
      0.28
    );
    this.matHotelLobby = new THREE.MeshStandardMaterial({
      map: makeShopfrontTexture(isNight, '#6d28d9'),
      emissive: new THREE.Color(0xfbbf24),
      emissiveIntensity: isNight ? 0.7 : 0.22,
      roughness: 0.22,
      metalness: 0.4,
      side: THREE.DoubleSide,
    });
    this.matHotelCrownGold = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: isNight ? 0.75 : 0.25,
      roughness: 0.25,
      metalness: 0.8,
      side: THREE.DoubleSide,
    });

    // Roofs
    this.matFlatRoof = makeMat(
      makeRoofTexture(isNight ? '#1e293b' : '#64748b', 'rgba(15,23,42,0.18)'),
      0.88,
      0.06
    );
    this.matRoofTerra = makeMat(
      makeRoofTexture(isNight ? '#6e2c22' : '#c2412d', 'rgba(40,15,10,0.25)'),
      0.7,
      0.15
    );
    this.matRoofEmerald = makeMat(
      makeRoofTexture(isNight ? '#174237' : '#15803d', 'rgba(10,30,20,0.25)'),
      0.7,
      0.15
    );
    this.matRoofBlue = makeMat(
      makeRoofTexture(isNight ? '#1e3a5f' : '#2563eb', 'rgba(10,25,60,0.25)'),
      0.7,
      0.18
    );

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
    const bufRoofTerra = createEmptyBuffers();
    const bufRoofEmerald = createEmptyBuffers();
    const bufRoofBlue = createEmptyBuffers();
    const bufHvac = createEmptyBuffers();

    const aptBuffers = [bufAptCream, bufAptCoral, bufAptSky, bufAptMint];
    const houseRoofBuffers = [bufRoofTerra, bufRoofEmerald, bufRoofBlue];

    for (const b of buildings) {
      if (b.coords.length < 4) continue;

      const mapped = b.coords.map(([lng, lat]) => this.toLocalMeters(lng, lat));
      const rawPts: [number, number][] = [];
      for (const p of mapped) {
        if (rawPts.length === 0) {
          rawPts.push(p);
        } else {
          const prev = rawPts[rawPts.length - 1];
          if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.2) {
            rawPts.push(p);
          }
        }
      }
      if (rawPts.length >= 2) {
        const first = rawPts[0];
        const last = rawPts[rawPts.length - 1];
        if (Math.hypot(last[0] - first[0], last[1] - first[1]) <= 0.2) {
          rawPts.pop();
        }
      }
      if (rawPts.length < 3) continue;

      let area2 = 0;
      for (let i = 0; i < rawPts.length; i++) {
        const [x1, z1] = rawPts[i];
        const [x2, z2] = rawPts[(i + 1) % rawPts.length];
        area2 += x1 * z2 - x2 * z1;
      }
      if (Math.abs(area2) < 6) continue;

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

      const h = b.height;
      const yBase = getAltitude(avgLng, avgLat);
      const yFloor = yBase - 2.0;

      // Private house with colorful 3D pitched roof
      if (b.category === 'house' && h <= 10.5 && pts.length <= 12) {
        const wallH = Math.max(3.2, h * 0.72);
        const ridgeH = wallH + 2.4;
        const roofBuf = houseRoofBuffers[Math.abs(b.id) % 3];

        for (let i = 0; i < pts.length; i++) {
          const [ax, az] = pts[i];
          const [bx, bz] = pts[(i + 1) % pts.length];
          const dx = bx - ax;
          const dz = bz - az;
          const len = Math.hypot(dx, dz);
          if (len < 0.3) continue;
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
            len / 9,
            (wallH + 2.0) / 9
          );

          const rnx = (wallH - ridgeH) * (bz - az);
          const rny = len * 2.4;
          const rnz = -(wallH - ridgeH) * (bx - ax);
          const rLen = Math.hypot(rnx, rny, rnz) || 1;
          pushTriangle(
            roofBuf,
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
            0,
            0,
            len / 6,
            0,
            len / 12,
            0.8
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
        if (len < 0.3) continue;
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
            yBase + h + (isHotel ? 1.1 : 0.65),
            bz,
            ax,
            yBase + h + (isHotel ? 1.1 : 0.65),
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

      // Flat Roof cap
      const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
      const tris = THREE.ShapeUtils.triangulateShape(contour, []);
      for (const [i0, i1, i2] of tris) {
        const [x0, z0] = pts[i0];
        const [x1, z1] = pts[i1];
        const [x2, z2] = pts[i2];
        pushTriangle(
          bufFlatRoof,
          x0,
          yBase + h,
          z0,
          x1,
          yBase + h,
          z1,
          x2,
          yBase + h,
          z2,
          0,
          1,
          0,
          x0 / 10,
          z0 / 10,
          x1 / 10,
          z1 / 10,
          x2 / 10,
          z2 / 10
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
    addMesh(bufRoofTerra, this.matRoofTerra);
    addMesh(bufRoofEmerald, this.matRoofEmerald);
    addMesh(bufRoofBlue, this.matRoofBlue);
    addMesh(bufHvac, this.matHvac);

    const mc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
    group.position.set(mc.x, mc.y, mc.z ?? 0);
    group.scale.set(this.scale, this.scale, this.scale);
    group.rotation.x = Math.PI / 2;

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

          addBox(bufTrunks, px, py, pz, 0.55, 3.2, 0.55, 2);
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

    const mc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
    group.position.set(mc.x, mc.y, mc.z ?? 0);
    group.scale.set(this.scale, this.scale, this.scale);
    group.rotation.x = Math.PI / 2;

    return group;
  }
}
