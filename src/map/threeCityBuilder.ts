import * as THREE from 'three';
import maplibregl from 'maplibre-gl';
import { ABAKAN_CENTER } from '../data/abakanGeo';
import type { AtmosphereMode } from '../types/abakan';

export type BuildingCategory = 'shop' | 'apartment' | 'house' | 'civic' | 'industrial';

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

  // Front (+Z), Back (-Z), Right (+X), Left (-X), Top (+Y)
  pushQuad(buf, x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1, 0, 0, w / uvScale, h / uvScale);
  pushQuad(buf, x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0, 0, 0, -1, 0, 0, w / uvScale, h / uvScale);
  pushQuad(buf, x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1, 1, 0, 0, 0, 0, d / uvScale, h / uvScale);
  pushQuad(buf, x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, -1, 0, 0, 0, 0, d / uvScale, h / uvScale);
  pushQuad(buf, x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, 0, 1, 0, 0, 0, w / uvScale, d / uvScale);
}

// Procedural sharp metric architectural textures for Three.js meshes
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

  // Concrete / brick subtle seams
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
      const lit = ((r * 7 + c * 13 + seed) % 5) === 0;
      const wx = c * cw + cw * 0.22;
      const wy = r * rh + rh * 0.22;
      const ww = cw * 0.56;
      const wh = rh * 0.58;

      // Window recess frame
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      ctx.fillStyle = lit ? litHex : windowHex;
      ctx.fillRect(wx, wy, ww, wh);

      // Mullion + glass highlight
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

function makeShopfrontTexture(isNight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Base masonry pillars
  ctx.fillStyle = isNight ? '#1e293b' : '#cbd5e1';
  ctx.fillRect(0, 0, 256, 128);

  // Colored fascia / shop signage header
  ctx.fillStyle = isNight ? '#0284c7' : '#1e3a5f';
  ctx.fillRect(0, 0, 256, 26);

  // Bright signage accent strip
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 24, 256, 5);

  // Large glass shop windows
  for (let i = 0; i < 4; i++) {
    const x = i * 64 + 6;
    ctx.fillStyle = isNight ? '#fde68a' : '#38bdf8';
    ctx.fillRect(x, 36, 52, 82);

    // Interior warm showcase glow
    const grad = ctx.createLinearGradient(x, 36, x, 118);
    grad.addColorStop(0, isNight ? 'rgba(251,191,36,0.9)' : 'rgba(186,230,253,0.95)');
    grad.addColorStop(1, isNight ? 'rgba(217,119,6,0.65)' : 'rgba(14,165,233,0.7)');
    ctx.fillStyle = grad;
    ctx.fillRect(x + 2, 38, 48, 78);

    // Glass reflection diagonal
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(x + 6, 38, 8, 78);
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

  // Corrugated seams / gravel speckles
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

  // Shared materials
  private matApartmentWall!: THREE.MeshStandardMaterial;
  private matTowerWall!: THREE.MeshStandardMaterial;
  private matHouseWall!: THREE.MeshStandardMaterial;
  private matCivicWall!: THREE.MeshStandardMaterial;
  private matIndustrialWall!: THREE.MeshStandardMaterial;
  private matShopfront!: THREE.MeshStandardMaterial;
  private matAwningAmber!: THREE.MeshStandardMaterial;
  private matAwningBlue!: THREE.MeshStandardMaterial;
  private matFlatRoof!: THREE.MeshStandardMaterial;
  private matPitchedRoofTerra!: THREE.MeshStandardMaterial;
  private matPitchedRoofSlate!: THREE.MeshStandardMaterial;
  private matHvac!: THREE.MeshStandardMaterial;

  constructor(atmosphere: AtmosphereMode) {
    this.initMaterials(atmosphere);
  }

  initMaterials(atmosphere: AtmosphereMode): void {
    const isNight = atmosphere === 'night';
    const isSunset = atmosphere === 'sunset';
    const litColor = isNight ? '#fbbf24' : isSunset ? '#fdba74' : '#bae6fd';
    const winColor = isNight ? '#0f172a' : isSunset ? '#1e293b' : '#334155';

    this.matApartmentWall = new THREE.MeshStandardMaterial({
      map: makeFacadeTexture(
        isNight ? '#334155' : '#dde3ec',
        'rgba(100,116,139,0.25)',
        winColor,
        litColor,
        4,
        4,
        1
      ),
      roughness: 0.72,
      metalness: 0.08,
    });

    this.matTowerWall = new THREE.MeshStandardMaterial({
      map: makeFacadeTexture(
        isNight ? '#1e3a5f' : '#94a3b8',
        'rgba(30,41,59,0.35)',
        isNight ? '#0c192c' : '#0284c7',
        isNight ? '#7dd3fc' : '#e0f2fe',
        5,
        5,
        3
      ),
      roughness: 0.35,
      metalness: 0.45,
    });

    this.matHouseWall = new THREE.MeshStandardMaterial({
      map: makeFacadeTexture(
        isNight ? '#3f3432' : '#ebd8c3',
        'rgba(120,85,60,0.2)',
        winColor,
        litColor,
        3,
        3,
        7
      ),
      roughness: 0.8,
      metalness: 0.04,
    });

    this.matCivicWall = new THREE.MeshStandardMaterial({
      map: makeFacadeTexture(
        isNight ? '#334155' : '#f1f5f9',
        'rgba(100,116,139,0.2)',
        winColor,
        litColor,
        4,
        4,
        11
      ),
      roughness: 0.55,
      metalness: 0.15,
    });

    this.matIndustrialWall = new THREE.MeshStandardMaterial({
      map: makeRoofTexture(isNight ? '#283244' : '#94a3b8', 'rgba(30,41,59,0.25)'),
      roughness: 0.65,
      metalness: 0.3,
    });

    this.matShopfront = new THREE.MeshStandardMaterial({
      map: makeShopfrontTexture(isNight),
      emissive: isNight ? new THREE.Color(0xb45309) : new THREE.Color(0x0284c7),
      emissiveIntensity: isNight ? 0.55 : 0.15,
      roughness: 0.25,
      metalness: 0.35,
    });

    this.matAwningAmber = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.45,
      metalness: 0.15,
    });

    this.matAwningBlue = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.45,
      metalness: 0.15,
    });

    this.matFlatRoof = new THREE.MeshStandardMaterial({
      map: makeRoofTexture(isNight ? '#1e293b' : '#64748b', 'rgba(15,23,42,0.18)'),
      roughness: 0.88,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });

    this.matPitchedRoofTerra = new THREE.MeshStandardMaterial({
      map: makeRoofTexture(isNight ? '#5c2b24' : '#b4533c', 'rgba(40,15,10,0.25)'),
      roughness: 0.72,
      metalness: 0.15,
      side: THREE.DoubleSide,
    });

    this.matPitchedRoofSlate = new THREE.MeshStandardMaterial({
      map: makeRoofTexture(isNight ? '#1e3a3a' : '#2f5d50', 'rgba(10,25,20,0.25)'),
      roughness: 0.72,
      metalness: 0.18,
      side: THREE.DoubleSide,
    });

    this.matHvac = new THREE.MeshStandardMaterial({
      color: isNight ? 0x475569 : 0xcbd5e1,
      roughness: 0.5,
      metalness: 0.4,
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

    const bufApt = createEmptyBuffers();
    const bufTower = createEmptyBuffers();
    const bufHouse = createEmptyBuffers();
    const bufCivic = createEmptyBuffers();
    const bufInd = createEmptyBuffers();
    const bufShopfront = createEmptyBuffers();
    const bufAwningAmber = createEmptyBuffers();
    const bufAwningBlue = createEmptyBuffers();
    const bufFlatRoof = createEmptyBuffers();
    const bufRoofTerra = createEmptyBuffers();
    const bufRoofSlate = createEmptyBuffers();
    const bufHvac = createEmptyBuffers();

    for (const b of buildings) {
      if (b.coords.length < 4) continue;

      // Convert ring to local meters (excluding closing point)
      const rawPts = b.coords.slice(0, -1).map(([lng, lat]) => this.toLocalMeters(lng, lat));
      if (rawPts.length < 3) continue;

      // Signed area in (x, z)
      let area2 = 0;
      for (let i = 0; i < rawPts.length; i++) {
        const [x1, z1] = rawPts[i];
        const [x2, z2] = rawPts[(i + 1) % rawPts.length];
        area2 += x1 * z2 - x2 * z1;
      }
      if (Math.abs(area2) < 6) continue;

      // Ensure consistent winding (CCW in (x, z) -> area2 > 0)
      const pts = area2 < 0 ? [...rawPts].reverse() : rawPts;

      // Centroid & bounding box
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

      // Select wall & roof strategy by category
      if (b.category === 'house' && h <= 10.5 && pts.length <= 10) {
        // Private house / cottage with 3D pitched hipped roof!
        const wallH = Math.max(3.2, h * 0.72);
        const ridgeH = wallH + 2.4;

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
            yBase,
            az,
            bx,
            yBase,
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
            wallH / 9
          );

          // Pitched roof slope triangle from wall top to apex
          const roofBuf = b.id % 3 === 0 ? bufRoofSlate : bufRoofTerra;
          const vx1 = ax - cx;
          const vz1 = az - cz;
          const vx2 = bx - cx;
          const vz2 = bz - cz;
          // Cross product for roof slope normal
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
            Math.hypot(vx1 + vx2, vz1 + vz2) / 12
          );
        }
        continue;
      }

      // Multi-story buildings, shops, malls, civic & industrial
      const hasShopfront = b.category === 'shop' || (b.category === 'apartment' && h >= 14 && b.id % 3 === 0);
      const shopH = hasShopfront ? Math.min(4.2, h * 0.65) : 0;

      const upperWallBuf =
        b.category === 'industrial'
          ? bufInd
          : b.category === 'civic'
            ? bufCivic
            : h >= 26
              ? bufTower
              : bufApt;

      const awningBuf = b.id % 2 === 0 ? bufAwningAmber : bufAwningBlue;

      for (let i = 0; i < pts.length; i++) {
        const [ax, az] = pts[i];
        const [bx, bz] = pts[(i + 1) % pts.length];
        const dx = bx - ax;
        const dz = bz - az;
        const len = Math.hypot(dx, dz);
        if (len < 0.3) continue;
        const nx = -dz / len;
        const nz = dx / len;

        if (hasShopfront) {
          // Ground-floor illuminated shopfront vitrine
          pushQuad(
            bufShopfront,
            ax,
            yBase,
            az,
            bx,
            yBase,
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

          // Protruding colored shop awning / fascia band above shopfront
          if (b.category === 'shop') {
            const ox = nx * 0.45;
            const oz = nz * 0.45;
            pushQuad(
              awningBuf,
              ax + ox,
              yBase + shopH - 0.5,
              az + oz,
              bx + ox,
              yBase + shopH - 0.5,
              bz + oz,
              bx + ox,
              yBase + shopH + 0.35,
              bz + oz,
              ax + ox,
              yBase + shopH + 0.35,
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

        // Upper facade walls with exact metric UVs (12m x 12m per tile)
        if (h > shopH + 0.3) {
          const wallLow = yBase + shopH;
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

        // Parapet rim around flat roof
        if (h >= 7) {
          pushQuad(
            bufFlatRoof,
            ax,
            yBase + h,
            az,
            bx,
            yBase + h,
            bz,
            bx,
            yBase + h + 0.65,
            bz,
            ax,
            yBase + h + 0.65,
            az,
            nx,
            0,
            nz,
            0,
            0,
            len / 8,
            0.2
          );
        }
      }

      // Flat roof cap using THREE.ShapeUtils.triangulateShape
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

      // Rooftop details: elevator penthouse or HVAC units on roofs
      const spanX = maxX - minX;
      const spanZ = maxZ - minZ;
      if (h >= 12 && spanX > 8 && spanZ > 8) {
        addBox(bufHvac, cx, yBase + h, cz, Math.min(5, spanX * 0.25), 2.1, Math.min(4, spanZ * 0.25));
      } else if (b.category === 'shop' && spanX > 10 && spanZ > 10) {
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

    addMesh(bufApt, this.matApartmentWall);
    addMesh(bufTower, this.matTowerWall);
    addMesh(bufHouse, this.matHouseWall);
    addMesh(bufCivic, this.matCivicWall);
    addMesh(bufInd, this.matIndustrialWall);
    addMesh(bufShopfront, this.matShopfront);
    addMesh(bufAwningAmber, this.matAwningAmber);
    addMesh(bufAwningBlue, this.matAwningBlue);
    addMesh(bufFlatRoof, this.matFlatRoof);
    addMesh(bufRoofTerra, this.matPitchedRoofTerra);
    addMesh(bufRoofSlate, this.matPitchedRoofSlate);
    addMesh(bufHvac, this.matHvac);

    // Position the entire city batch at ABAKAN_CENTER (0 altitude; individual vertices carry yBase)
    const mc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
    group.position.set(mc.x, mc.y, mc.z ?? 0);
    group.scale.set(this.scale, -this.scale, this.scale);
    group.rotation.x = Math.PI / 2;

    return group;
  }

  buildTreesGroup(getAltitude: (lng: number, lat: number) => number): THREE.Group {
    const group = new THREE.Group();
    const bufTrunks = createEmptyBuffers();
    const bufPines = createEmptyBuffers();
    const bufBirches = createEmptyBuffers();

    const treeZones: Array<{ lngMin: number; lngMax: number; latMin: number; latMax: number; step: number }> = [
      // Преображенский парк и Сады Мечты
      { lngMin: 91.425, lngMax: 91.436, latMin: 53.7395, latMax: 53.7438, step: 0.00075 },
      // Парк Победы и Черногорский парк
      { lngMin: 91.425, lngMax: 91.440, latMin: 53.7232, latMax: 53.7265, step: 0.00075 },
      // Сквер Первомайской площади и Орлёнок
      { lngMin: 91.441, lngMax: 91.448, latMin: 53.7202, latMax: 53.7248, step: 0.00085 },
      // Парк культуры и отдыха (Зона отдыха)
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

          // Trunk
          addBox(bufTrunks, px, py, pz, 0.55, 3.2, 0.55, 2);

          if (idx % 2 === 0) {
            // Layered Siberian pine canopy
            addBox(bufPines, px, py + 2.8, pz, 3.4, 3.2, 3.4, 4);
            addBox(bufPines, px, py + 5.6, pz, 2.2, 2.8, 2.2, 4);
          } else {
            // Birch / broadleaf rounded canopy
            addBox(bufBirches, px, py + 3.0, pz, 3.6, 3.6, 3.6, 4);
          }
        }
      }
    }

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    const birchMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });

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
    group.scale.set(this.scale, -this.scale, this.scale);
    group.rotation.x = Math.PI / 2;

    return group;
  }
}
