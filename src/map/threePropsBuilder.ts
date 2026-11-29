import * as THREE from 'three';
import maplibregl from 'maplibre-gl';
import { ABAKAN_CENTER, ABAKAN_STREETS_GEOJSON } from '../data/abakanGeo';
import type { AtmosphereMode } from '../types/abakan';

export type PropKind = 'pine' | 'birch' | 'bush' | 'bench' | 'trash';

export interface StreetPropItem {
  id: string;
  kind: PropKind;
  lng: number;
  lat: number;
  yawRad: number;
  scale: number;
}

interface PropBuffers {
  positions: number[];
  normals: number[];
  uvs: number[];
}

function emptyBuf(): PropBuffers {
  return { positions: [], normals: [], uvs: [] };
}

function toGeom(b: PropBuffers): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uvs, 2));
  return g;
}

function pushTri(
  b: PropBuffers,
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
  b.positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  b.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  b.uvs.push(ua, va, ub, vb, uc, vc);
}

// Oriented box in local meters centered at (px, py_bottom, pz), rotated by yawRad around +Y
function addOrientedBox(
  buf: PropBuffers,
  px: number,
  pyBottom: number,
  pz: number,
  lx: number,
  ly: number,
  lz: number,
  w: number,
  h: number,
  d: number,
  cosY: number,
  sinY: number,
  tiltX = 0
): void {
  const hw = w / 2;
  const hd = d / 2;
  const cosT = Math.cos(tiltX);
  const sinT = Math.sin(tiltX);

  const tx = (x: number, y: number, z: number): [number, number, number] => {
    const ry = y * cosT - z * sinT;
    const rz = y * sinT + z * cosT;
    const rx = x + lx;
    const fz = rz + lz;
    return [
      px + rx * cosY - fz * sinY,
      pyBottom + ly + ry,
      pz + rx * sinY + fz * cosY,
    ];
  };

  const rn = (nx: number, ny: number, nz: number): [number, number, number] => {
    const ry = ny * cosT - nz * sinT;
    const rz = ny * sinT + nz * cosT;
    return [nx * cosY - rz * sinY, ry, nx * sinY + rz * cosY];
  };

  const quad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    n: [number, number, number]
  ) => {
    pushTri(buf, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], n[0], n[1], n[2], 0, 0, 1, 0, 1, 1);
    pushTri(buf, p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2], n[0], n[1], n[2], 0, 0, 1, 1, 0, 1);
  };

  const v000 = tx(-hw, 0, -hd);
  const v100 = tx(hw, 0, -hd);
  const v110 = tx(hw, h, -hd);
  const v010 = tx(-hw, h, -hd);
  const v001 = tx(-hw, 0, hd);
  const v101 = tx(hw, 0, hd);
  const v111 = tx(hw, h, hd);
  const v011 = tx(-hw, h, hd);

  quad(v001, v101, v111, v011, rn(0, 0, 1));
  quad(v100, v000, v010, v110, rn(0, 0, -1));
  quad(v101, v100, v110, v111, rn(1, 0, 0));
  quad(v000, v001, v011, v010, rn(-1, 0, 0));
  quad(v011, v111, v110, v010, rn(0, 1, 0));
}

// Tapered 6-sided cone / cylinder frustum for realistic trunks & pine tiers
function addFrustum(
  buf: PropBuffers,
  px: number,
  pyBottom: number,
  pz: number,
  rBottom: number,
  rTop: number,
  h: number,
  sides = 6
): void {
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);

    const bx0 = px + c0 * rBottom;
    const bz0 = pz + s0 * rBottom;
    const bx1 = px + c1 * rBottom;
    const bz1 = pz + s1 * rBottom;

    const tx0 = px + c0 * rTop;
    const tz0 = pz + s0 * rTop;
    const tx1 = px + c1 * rTop;
    const tz1 = pz + s1 * rTop;

    const midA = (a0 + a1) / 2;
    const nx = Math.cos(midA);
    const nz = Math.sin(midA);

    pushTri(buf, bx0, pyBottom, bz0, bx1, pyBottom, bz1, tx1, pyBottom + h, tz1, nx, 0.25, nz, 0, 0, 1, 0, 1, 1);
    if (rTop > 0.05) {
      pushTri(buf, bx0, pyBottom, bz0, tx1, pyBottom + h, tz1, tx0, pyBottom + h, tz0, nx, 0.25, nz, 0, 0, 1, 1, 0, 1);
    }
  }
}

// Multi-lobe faceted canopy for deciduous trees & bushes
function addFoliageCrown(
  buf: PropBuffers,
  px: number,
  pyBottom: number,
  pz: number,
  rx: number,
  ry: number,
  rz: number
): void {
  // Build an 8-sided double frustum + cap so crowns look organic, not boxy
  const yMid = pyBottom + ry * 0.45;
  const yTop = pyBottom + ry;
  const sides = 7;
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);

    const bx0 = px + c0 * rx * 0.65;
    const bz0 = pz + s0 * rz * 0.65;
    const bx1 = px + c1 * rx * 0.65;
    const bz1 = pz + s1 * rz * 0.65;

    const mx0 = px + c0 * rx;
    const mz0 = pz + s0 * rz;
    const mx1 = px + c1 * rx;
    const mz1 = pz + s1 * rz;

    const nx = Math.cos((a0 + a1) / 2);
    const nz = Math.sin((a0 + a1) / 2);

    // Lower flare
    pushTri(buf, bx0, pyBottom, bz0, bx1, pyBottom, bz1, mx1, yMid, mz1, nx, -0.3, nz, 0, 0, 1, 0, 1, 0.5);
    pushTri(buf, bx0, pyBottom, bz0, mx1, yMid, mz1, mx0, yMid, mz0, nx, -0.3, nz, 0, 0, 1, 0.5, 0, 0.5);
    // Upper dome
    pushTri(buf, mx0, yMid, mz0, mx1, yMid, mz1, px, yTop, pz, nx, 0.55, nz, 0, 0.5, 1, 0.5, 0.5, 1);
  }
}

function makeBarkTexture(isBirch: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  if (isBirch) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 42; i++) {
      const y = (i * 19) % 128;
      const x = (i * 37) % 110;
      ctx.fillStyle = i % 3 === 0 ? '#1e293b' : '#475569';
      ctx.fillRect(x, y, 14 + (i % 16), 3);
    }
  } else {
    ctx.fillStyle = '#5c3d28';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#3f2718' : '#6e4a31';
      ctx.fillRect(x, 0, 4, 128);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFoliageTexture(baseHex: string, lightHex: string, darkHex: string, hasFlowers = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 180; i++) {
    const x = (i * 53) % 128;
    const y = (i * 89) % 128;
    ctx.fillStyle = i % 3 === 0 ? lightHex : darkHex;
    ctx.beginPath();
    ctx.arc(x, y, 3 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }

  if (hasFlowers) {
    for (let i = 0; i < 24; i++) {
      const x = (i * 41 + 7) % 120;
      const y = (i * 67 + 11) % 120;
      ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fef08a';
      ctx.fillRect(x, y, 3, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWoodPlankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c27d38';
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? '#a86424' : '#d48d46';
    ctx.fillRect(0, y, 128, 13);
    ctx.fillStyle = '#5c3310';
    ctx.fillRect(0, y + 13, 128, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTrashBinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 128, 128);

  // Vertical metal ribs & recycling band
  for (let x = 0; x < 128; x += 16) {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(x, 0, 4, 128);
  }
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 18, 128, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ThreePropsBuilder {
  private originMerc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
  private scale = this.originMerc.meterInMercatorCoordinateUnits();

  private matPineBark!: THREE.MeshStandardMaterial;
  private matBirchBark!: THREE.MeshStandardMaterial;
  private matPineNeedles!: THREE.MeshStandardMaterial;
  private matBirchCanopy!: THREE.MeshStandardMaterial;
  private matBushFoliage!: THREE.MeshStandardMaterial;
  private matBenchWood!: THREE.MeshStandardMaterial;
  private matCastIron!: THREE.MeshStandardMaterial;
  private matTrashBody!: THREE.MeshStandardMaterial;

  constructor(atmosphere: AtmosphereMode) {
    this.initMaterials(atmosphere);
  }

  initMaterials(atmosphere: AtmosphereMode): void {
    const tint = atmosphere === 'night' ? 0x64748b : atmosphere === 'sunset' ? 0xffd7ba : 0xffffff;

    this.matPineBark = new THREE.MeshStandardMaterial({
      map: makeBarkTexture(false),
      color: tint,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    this.matBirchBark = new THREE.MeshStandardMaterial({
      map: makeBarkTexture(true),
      color: tint,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });
    this.matPineNeedles = new THREE.MeshStandardMaterial({
      map: makeFoliageTexture('#14532d', '#166534', '#052e16', false),
      color: tint,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    this.matBirchCanopy = new THREE.MeshStandardMaterial({
      map: makeFoliageTexture('#22c55e', '#4ade80', '#15803d', false),
      color: tint,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });
    this.matBushFoliage = new THREE.MeshStandardMaterial({
      map: makeFoliageTexture('#16a34a', '#86efac', '#14532d', true),
      color: tint,
      roughness: 0.84,
      side: THREE.DoubleSide,
    });
    this.matBenchWood = new THREE.MeshStandardMaterial({
      map: makeWoodPlankTexture(),
      color: tint,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    this.matCastIron = new THREE.MeshStandardMaterial({
      color: atmosphere === 'night' ? 0x334155 : 0x1e293b,
      roughness: 0.45,
      metalness: 0.6,
      side: THREE.DoubleSide,
    });
    this.matTrashBody = new THREE.MeshStandardMaterial({
      map: makeTrashBinTexture(),
      color: tint,
      roughness: 0.55,
      metalness: 0.35,
      side: THREE.DoubleSide,
    });
  }

  private toLocalMeters(lng: number, lat: number): [number, number] {
    const mc = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    return [(mc.x - this.originMerc.x) / this.scale, -(mc.y - this.originMerc.y) / this.scale];
  }

  // Generate street-aligned trees, bushes, benches & trash bins from loaded streets + parks + OSM nodes
  collectPropsFromMap(
    map: maplibregl.Map,
    osmProps: StreetPropItem[] = []
  ): StreetPropItem[] {
    const items: StreetPropItem[] = [];
    const seenCell = new Set<string>();

    const addProp = (kind: PropKind, lng: number, lat: number, yawRad: number, scale = 1) => {
      const key = `${kind}:${Math.round(lng * 12000)}:${Math.round(lat * 12000)}`;
      if (seenCell.has(key)) return;
      seenCell.add(key);
      items.push({ id: key, kind, lng, lat, yawRad, scale });
    };

    // 1. Real OSM mapped nodes first
    for (const p of osmProps) {
      addProp(p.kind, p.lng, p.lat, p.yawRad, p.scale);
    }

    // 2. Main Abakan boulevards & streets (trees + bushes + paired benches & trash bins on sidewalks)
    const cosLat = Math.cos((ABAKAN_CENTER[1] * Math.PI) / 180);
    const mPerLon = 111320 * cosLat;
    const mPerLat = 111320;

    const processRoadLine = (coords: [number, number][], isMajor: boolean) => {
      let accDist = 0;
      let stepIdx = 0;
      for (let i = 0; i < coords.length - 1; i++) {
        const [lon0, lat0] = coords[i];
        const [lon1, lat1] = coords[i + 1];
        const dxM = (lon1 - lon0) * mPerLon;
        const dzM = (lat1 - lat0) * mPerLat;
        const segLen = Math.hypot(dxM, dzM);
        if (segLen < 4) continue;

        const ux = dxM / segLen;
        const uz = dzM / segLen;
        // Normal perpendicular to road
        const nx = -uz;
        const nz = ux;
        const yaw = Math.atan2(uz, ux);

        const spacing = isMajor ? 22 : 28;
        let d = (spacing - (accDist % spacing)) % spacing;
        while (d < segLen) {
          const t = d / segLen;
          const baseLon = lon0 + (lon1 - lon0) * t;
          const baseLat = lat0 + (lat1 - lat0) * t;
          stepIdx++;

          const sideOffsetM = isMajor ? 9.5 : 6.2;
          const sideSign = stepIdx % 2 === 0 ? 1 : -1;

          // Tree along sidewalk
          const treeLon = baseLon + (nx * sideSign * sideOffsetM) / mPerLon;
          const treeLat = baseLat + (nz * sideSign * sideOffsetM) / mPerLat;
          addProp(stepIdx % 3 === 0 ? 'pine' : 'birch', treeLon, treeLat, yaw, 0.9 + (stepIdx % 4) * 0.12);

          // Bush every stop along sidewalk edge
          const bushLon = baseLon + (nx * -sideSign * (sideOffsetM - 1.2)) / mPerLon;
          const bushLat = baseLat + (nz * -sideSign * (sideOffsetM - 1.2)) / mPerLat;
          addProp('bush', bushLon, bushLat, yaw, 0.85 + (stepIdx % 3) * 0.2);

          // Bench + paired trash bin every 2nd/3rd interval along boulevards & streets
          if (stepIdx % (isMajor ? 2 : 3) === 0) {
            const benchOffM = sideOffsetM - 1.8;
            const benchLon = baseLon + (nx * sideSign * benchOffM + ux * 3.2) / mPerLon;
            const benchLat = baseLat + (nz * sideSign * benchOffM + uz * 3.2) / mPerLat;
            const benchYaw = sideSign > 0 ? yaw : yaw + Math.PI;
            addProp('bench', benchLon, benchLat, benchYaw, 1);

            const binLon = benchLon + (ux * 1.45) / mPerLon;
            const binLat = benchLat + (uz * 1.45) / mPerLat;
            addProp('trash', binLon, binLat, benchYaw, 1);
          }

          d += spacing;
        }
        accDist += segLen;
      }
    };

    for (const f of ABAKAN_STREETS_GEOJSON.features) {
      if (f.geometry.type === 'LineString') {
        processRoadLine(f.geometry.coordinates as [number, number][], true);
      }
    }

    // 3. Also sample visible OpenFreeMap streets & parks around current viewport
    if (map.isStyleLoaded()) {
      const roadFeats = map.querySourceFeatures('openfreemap', { sourceLayer: 'transportation' });
      let roadCount = 0;
      for (const rf of roadFeats) {
        if (roadCount > 180) break;
        const cls = String(rf.properties?.class || '');
        if (!['primary', 'secondary', 'tertiary', 'minor', 'path'].includes(cls)) continue;
        if (rf.geometry.type === 'LineString') {
          processRoadLine(rf.geometry.coordinates as [number, number][], cls === 'primary' || cls === 'secondary');
          roadCount++;
        }
      }
    }

    // 4. Verified Abakan Parks: dense groves of trees, bushes, park benches & trash bins
    const parkZones = [
      // Преображенский парк и Сады Мечты
      { lngMin: 91.4255, lngMax: 91.436, latMin: 53.7395, latMax: 53.7438, step: 0.00055 },
      // Черногорский парк
      { lngMin: 91.426, lngMax: 91.439, latMin: 53.7234, latMax: 53.7263, step: 0.00058 },
      // Парк «Орлёнок» и сквер на Ленина
      { lngMin: 91.4415, lngMax: 91.4478, latMin: 53.7204, latMax: 53.7248, step: 0.00062 },
      // Парк Культуры и Отдыха (Зона отдыха)
      { lngMin: 91.474, lngMax: 91.491, latMin: 53.7115, latMax: 53.7235, step: 0.00085 },
      // Парк Победы
      { lngMin: 91.433, lngMax: 91.439, latMin: 53.7175, latMax: 53.7198, step: 0.00055 },
    ];

    let pIdx = 0;
    for (const z of parkZones) {
      for (let lng = z.lngMin; lng <= z.lngMax; lng += z.step) {
        for (let lat = z.latMin; lat <= z.latMax; lat += z.step * 0.68) {
          pIdx++;
          const jLng = lng + (((pIdx * 17) % 10) - 5) * 0.000035;
          const jLat = lat + (((pIdx * 31) % 10) - 5) * 0.000025;
          const yaw = ((pIdx * 47) % 360) * (Math.PI / 180);

          if (pIdx % 4 === 0) {
            addProp('bush', jLng, jLat, yaw, 0.9 + (pIdx % 3) * 0.25);
          } else {
            addProp(pIdx % 2 === 0 ? 'pine' : 'birch', jLng, jLat, yaw, 0.85 + (pIdx % 4) * 0.14);
          }

          if (pIdx % 7 === 0) {
            addProp('bench', jLng + 0.00003, jLat, yaw, 1);
            addProp('trash', jLng + 0.00005, jLat + 0.00001, yaw, 1);
          }
        }
      }
    }

    return items.slice(0, 6500);
  }

  buildPropsGroup(
    items: StreetPropItem[],
    getAltitude: (lng: number, lat: number) => number
  ): THREE.Group {
    const group = new THREE.Group();

    const bufPineBark = emptyBuf();
    const bufBirchBark = emptyBuf();
    const bufPineNeedles = emptyBuf();
    const bufBirchCanopy = emptyBuf();
    const bufBushes = emptyBuf();
    const bufBenchWood = emptyBuf();
    const bufCastIron = emptyBuf();
    const bufTrashBody = emptyBuf();

    for (const item of items) {
      const [px, pz] = this.toLocalMeters(item.lng, item.lat);
      const py = getAltitude(item.lng, item.lat);
      const s = item.scale;
      const cosY = Math.cos(item.yawRad);
      const sinY = Math.sin(item.yawRad);

      if (item.kind === 'pine') {
        // Pine trunk + 3 conical pine-needle tiers
        addFrustum(bufPineBark, px, py - 1.0, pz, 0.32 * s, 0.14 * s, 4.2 * s, 6);
        addFrustum(bufPineNeedles, px, py + 2.4 * s, pz, 2.2 * s, 0.7 * s, 2.6 * s, 7);
        addFrustum(bufPineNeedles, px, py + 4.2 * s, pz, 1.65 * s, 0.45 * s, 2.4 * s, 7);
        addFrustum(bufPineNeedles, px, py + 5.9 * s, pz, 1.05 * s, 0.06 * s, 2.1 * s, 7);
      } else if (item.kind === 'birch') {
        // White-spotted birch trunk + multi-lobe green leaf crown
        addFrustum(bufBirchBark, px, py - 1.0, pz, 0.24 * s, 0.12 * s, 3.8 * s, 6);
        addFoliageCrown(bufBirchCanopy, px, py + 2.5 * s, pz, 2.1 * s, 4.2 * s, 2.1 * s);
        addFoliageCrown(
          bufBirchCanopy,
          px + 0.65 * s,
          py + 3.1 * s,
          pz + 0.4 * s,
          1.35 * s,
          2.6 * s,
          1.35 * s
        );
      } else if (item.kind === 'bush') {
        // Low organic shrub cluster (main bush + 2 side shoots)
        addFoliageCrown(bufBushes, px, py - 0.3, pz, 1.15 * s, 1.45 * s, 1.15 * s);
        addFoliageCrown(
          bufBushes,
          px + 0.55 * s * cosY,
          py - 0.3,
          pz + 0.55 * s * sinY,
          0.75 * s,
          1.05 * s,
          0.75 * s
        );
      } else if (item.kind === 'bench') {
        // Multi-part 3D Bench: 2 cast-iron legs/armrests + 3 wooden seat planks + 2 backrest planks
        addOrientedBox(bufCastIron, px, py - 0.4, pz, -0.78, 0, 0, 0.09, 0.85, 0.52, cosY, sinY);
        addOrientedBox(bufCastIron, px, py - 0.4, pz, 0.78, 0, 0, 0.09, 0.85, 0.52, cosY, sinY);
        // Armrests
        addOrientedBox(bufCastIron, px, py, pz, -0.78, 0.62, 0, 0.11, 0.07, 0.54, cosY, sinY);
        addOrientedBox(bufCastIron, px, py, pz, 0.78, 0.62, 0, 0.11, 0.07, 0.54, cosY, sinY);
        // Seat planks
        addOrientedBox(bufBenchWood, px, py, pz, 0, 0.44, 0.12, 1.82, 0.07, 0.18, cosY, sinY);
        addOrientedBox(bufBenchWood, px, py, pz, 0, 0.44, -0.09, 1.82, 0.07, 0.18, cosY, sinY);
        // Backrest planks (tilted slightly)
        addOrientedBox(bufBenchWood, px, py, pz, 0, 0.66, -0.24, 1.82, 0.15, 0.06, cosY, sinY, -0.2);
        addOrientedBox(bufBenchWood, px, py, pz, 0, 0.86, -0.28, 1.82, 0.15, 0.06, cosY, sinY, -0.2);
      } else if (item.kind === 'trash') {
        // Multi-part 3D Trash Bin: metal mounting post + green ribbed cylinder body + dark rim/hood
        addOrientedBox(bufCastIron, px, py - 0.4, pz, 0, 0, 0, 0.1, 1.32, 0.1, cosY, sinY);
        addFrustum(bufTrashBody, px, py + 0.18, pz, 0.24, 0.27, 0.68, 8);
        addFrustum(bufCastIron, px, py + 0.86, pz, 0.28, 0.22, 0.14, 8);
      }
    }

    const add = (buf: PropBuffers, mat: THREE.Material) => {
      if (buf.positions.length === 0) return;
      const m = new THREE.Mesh(toGeom(buf), mat);
      m.frustumCulled = false;
      group.add(m);
    };

    add(bufPineBark, this.matPineBark);
    add(bufBirchBark, this.matBirchBark);
    add(bufPineNeedles, this.matPineNeedles);
    add(bufBirchCanopy, this.matBirchCanopy);
    add(bufBushes, this.matBushFoliage);
    add(bufBenchWood, this.matBenchWood);
    add(bufCastIron, this.matCastIron);
    add(bufTrashBody, this.matTrashBody);

    return group;
  }
}
