import * as THREE from 'three';
import maplibregl from 'maplibre-gl';
import { ABAKAN_CENTER, ABAKAN_LANDMARKS, ABAKAN_STREETS_GEOJSON } from '../data/abakanGeo';
import { ThreeCityBuilder, type OsmBuildingData } from './threeCityBuilder';
import { ThreePropsBuilder, type StreetPropItem } from './threePropsBuilder';
import type { AtmosphereMode, AbakanLandmark } from '../types/abakan';

interface AnimatedTrafficItem {
  points: THREE.Vector3[];
  mesh: THREE.Mesh;
  progress: number;
  speed: number;
  coords: [number, number][];
}

interface PlacedLandmark {
  lm: AbakanLandmark;
  group: THREE.Group;
  extraOffsetAlt: number;
  scaleMult: number;
}

function createWindowFacadeTexture(bgHex: string, winHex: string, litHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal floor bands
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 4);
  }

  // Windows grid
  const cols = 8;
  const rows = 8;
  const padX = 6;
  const padY = 6;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = (r * 7 + c * 13) % 5 === 0;
      ctx.fillStyle = lit ? litHex : winHex;
      ctx.fillRect(c * cellW + padX, r * cellH + padY, cellW - padX * 2, cellH - padY * 2);
      // Window frame reflection
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(c * cellW + padX, r * cellH + padY, 4, cellH - padY * 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStoneTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle masonry blocks & grain
  for (let y = 0; y < 256; y += 32) {
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStadiumPitchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  // Mowed turf stripes
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#16a34a';
    ctx.fillRect((i * 512) / 12, 0, 512 / 12 + 1, 340);
  }

  // White pitch markings
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 20, 464, 300);

  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(256, 20);
  ctx.lineTo(256, 320);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(256, 170, 46, 0, Math.PI * 2);
  ctx.stroke();

  // Penalty boxes
  ctx.strokeRect(24, 95, 68, 150);
  ctx.strokeRect(420, 95, 68, 150);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlazaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedMetalTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = streakHex;
  ctx.lineWidth = 1;
  for (let y = 0; y < 128; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class AbakanThreeLayer implements maplibregl.CustomLayerInterface {
  id = 'abakan-three-landmarks';
  type: 'custom' = 'custom';
  renderingMode: '3d' = '3d';

  private map: maplibregl.Map | null = null;
  private camera = new THREE.Camera();
  private scene = new THREE.Scene();
  private renderer: THREE.WebGLRenderer | null = null;

  private originMerc = maplibregl.MercatorCoordinate.fromLngLat(ABAKAN_CENTER, 0);
  private meterScale = this.originMerc.meterInMercatorCoordinateUnits();
  private lastValidElev = 342;

  private landmarksGroup = new THREE.Group();
  private trafficGroup = new THREE.Group();
  private cityRootGroup = new THREE.Group();
  private treesRootGroup = new THREE.Group();

  private cityBuilder: ThreeCityBuilder | null = null;
  private propsBuilder: ThreePropsBuilder | null = null;
  private cachedBuildings: OsmBuildingData[] = [];
  private cachedOsmProps: StreetPropItem[] = [];
  private showBuildings3D = true;

  private ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  private sunLight = new THREE.DirectionalLight(0xfff5e4, 1.5);
  private fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);

  private placedLandmarks: PlacedLandmark[] = [];
  private ferrisWheel: THREE.Group | null = null;
  private airportRadar: THREE.Object3D | null = null;
  private airplane: THREE.Group | null = null;
  private eternalFlame: THREE.Mesh | null = null;
  private trafficItems: AnimatedTrafficItem[] = [];
  private glowMaterials: THREE.MeshStandardMaterial[] = [];

  private showModels = true;
  private showTraffic = true;
  private clock = new THREE.Clock();

  private facadeTex!: THREE.CanvasTexture;
  private glassFacadeTex!: THREE.CanvasTexture;
  private stoneTex!: THREE.CanvasTexture;
  private pitchTex!: THREE.CanvasTexture;
  private plazaTex!: THREE.CanvasTexture;
  private goldTex!: THREE.CanvasTexture;
  private roofMetalTex!: THREE.CanvasTexture;

  onAdd(map: maplibregl.Map, gl: WebGLRenderingContext): void {
    this.map = map;

    this.facadeTex = createWindowFacadeTexture('#cbd5e1', '#1e293b', '#fde68a');
    this.glassFacadeTex = createWindowFacadeTexture('#0f172a', '#0284c7', '#7dd3fc');
    this.stoneTex = createStoneTexture('#f1f5f9');
    this.pitchTex = createStadiumPitchTexture();
    this.plazaTex = createPlazaTexture();
    this.goldTex = createBrushedMetalTexture('#fbbf24', 'rgba(255,255,255,0.22)');
    this.roofMetalTex = createBrushedMetalTexture('#334155', 'rgba(148,163,184,0.2)');

    this.scene.add(this.ambientLight);
    this.sunLight.position.set(0.45, 0.9, -0.5);
    this.scene.add(this.sunLight);
    this.fillLight.position.set(-0.6, 0.5, 0.4);
    this.scene.add(this.fillLight);

    this.scene.add(this.landmarksGroup);
    this.scene.add(this.trafficGroup);
    this.scene.add(this.cityRootGroup);
    this.scene.add(this.treesRootGroup);

    this.cityBuilder = new ThreeCityBuilder('day', () => this.map?.triggerRepaint());
    this.propsBuilder = new ThreePropsBuilder('day');
    this.rebuildTrees();

    this.buildLandmarks();
    this.buildTrafficPulses();

    this.landmarksGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.frustumCulled = false;
        if (mesh.material && !Array.isArray(mesh.material)) {
          mesh.material.side = THREE.DoubleSide;
        }
      }
    });
    this.trafficGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).frustumCulled = false;
      }
    });

    this.renderer = new THREE.WebGLRenderer({
      canvas: map.getCanvas(),
      context: gl,
      antialias: true,
    });
    this.renderer.autoClear = false;
  }

  onRemove(): void {
    this.renderer = null;
    this.map = null;
  }

  setCityBuildings(buildings: OsmBuildingData[]): void {
    this.cachedBuildings = buildings;
    this.rebuildCityBuildings();
  }

  rebuildCityBuildings(): void {
    if (!this.cityBuilder || !this.map) return;
    while (this.cityRootGroup.children.length > 0) {
      const child = this.cityRootGroup.children[0];
      this.cityRootGroup.remove(child);
    }
    if (this.cachedBuildings.length === 0) return;
    const built = this.cityBuilder.buildCityGroup(this.cachedBuildings, (lng, lat) =>
      this.getGroundAltitude(lng, lat)
    );
    this.cityRootGroup.add(built);
    this.map.triggerRepaint();
  }

  setStreetProps(osmProps: StreetPropItem[]): void {
    this.cachedOsmProps = osmProps;
    this.rebuildTrees();
  }

  rebuildTrees(): void {
    if (!this.propsBuilder || !this.map) return;
    while (this.treesRootGroup.children.length > 0) {
      const child = this.treesRootGroup.children[0];
      this.treesRootGroup.remove(child);
    }
    const items = this.propsBuilder.collectPropsFromMap(this.map, this.cachedOsmProps);
    const built = this.propsBuilder.buildPropsGroup(items, (lng, lat) =>
      this.getGroundAltitude(lng, lat)
    );
    this.treesRootGroup.add(built);
    this.map.triggerRepaint();
  }

  setVisibility(showModels: boolean, showTraffic: boolean, showBuildings3D = true): void {
    this.showModels = showModels;
    this.showTraffic = showTraffic;
    this.showBuildings3D = showBuildings3D;
    this.landmarksGroup.visible = showModels;
    this.treesRootGroup.visible = showModels;
    this.trafficGroup.visible = showTraffic;
    this.cityRootGroup.visible = showBuildings3D;
  }

  setAtmosphere(mode: AtmosphereMode): void {
    this.cityBuilder?.initMaterials(mode);
    this.propsBuilder?.initMaterials(mode);
    if (this.cachedBuildings.length > 0) {
      this.rebuildCityBuildings();
    }
    this.rebuildTrees();
    if (mode === 'day') {
      this.ambientLight.color.setHex(0xffffff);
      this.ambientLight.intensity = 1.05;
      this.sunLight.color.setHex(0xfffaf0);
      this.sunLight.intensity = 1.45;
      this.sunLight.position.set(0.45, 0.9, -0.5);
      this.fillLight.intensity = 0.55;
      this.glowMaterials.forEach((m) => (m.emissiveIntensity = 0.35));
    } else if (mode === 'sunset') {
      this.ambientLight.color.setHex(0xffd4b8);
      this.ambientLight.intensity = 0.85;
      this.sunLight.color.setHex(0xff8c42);
      this.sunLight.intensity = 1.8;
      this.sunLight.position.set(-0.85, 0.5, -0.35);
      this.fillLight.color.setHex(0x818cf8);
      this.fillLight.intensity = 0.65;
      this.glowMaterials.forEach((m) => (m.emissiveIntensity = 1.0));
    } else {
      this.ambientLight.color.setHex(0x60a5fa);
      this.ambientLight.intensity = 0.55;
      this.sunLight.color.setHex(0x93c5fd);
      this.sunLight.intensity = 0.85;
      this.sunLight.position.set(0.2, 0.85, 0.5);
      this.fillLight.color.setHex(0x38bdf8);
      this.fillLight.intensity = 0.85;
      this.glowMaterials.forEach((m) => (m.emissiveIntensity = 1.85));
    }
  }

  private getGroundAltitude(lng: number, lat: number): number {
    if (!this.map) return 0;
    const terrain = this.map.getTerrain();
    if (!terrain) return 0;
    const elev = this.map.queryTerrainElevation([lng, lat]);
    if (elev !== null && elev > 10) {
      this.lastValidElev = elev;
      return elev;
    }
    return this.lastValidElev;
  }

  private toLocalMeters(lng: number, lat: number): [number, number] {
    const mc = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    return [
      (mc.x - this.originMerc.x) / this.meterScale,
      -(mc.y - this.originMerc.y) / this.meterScale,
    ];
  }

  private placeAtLngLat(
    obj: THREE.Object3D,
    lng: number,
    lat: number,
    altitudeMeters = 0,
    scaleMultiplier = 1
  ): void {
    const [lx, lz] = this.toLocalMeters(lng, lat);
    obj.position.set(lx, altitudeMeters, lz);
    obj.scale.set(scaleMultiplier, scaleMultiplier, scaleMultiplier);
    obj.rotation.x = 0;
  }

  private createGlowMaterial(color: number, emissive: number): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.4,
    });
    this.glowMaterials.push(mat);
    return mat;
  }

  private buildLandmarks(): void {
    for (const lm of ABAKAN_LANDMARKS) {
      const group = this.createLandmarkModel(lm);
      const scaleMult = 1.15;
      const alt = this.getGroundAltitude(lm.coordinates[0], lm.coordinates[1]);
      this.placeAtLngLat(group, lm.coordinates[0], lm.coordinates[1], alt, scaleMult);
      this.landmarksGroup.add(group);
      this.placedLandmarks.push({
        lm,
        group,
        extraOffsetAlt: 0,
        scaleMult,
      });
    }

    // Animated airplane orbiting Abakan valley
    const planeGroup = new THREE.Group();
    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 1.5, 24, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.25 })
    );
    fuselage.rotation.z = Math.PI / 2;
    planeGroup.add(fuselage);

    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(7, 0.6, 26),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4, roughness: 0.3 })
    );
    planeGroup.add(wing);

    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(4, 5.5, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x0284c7 })
    );
    tail.position.set(-10, 2.8, 0);
    planeGroup.add(tail);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 8, 8),
      this.createGlowMaterial(0xef4444, 0xff2222)
    );
    beacon.position.set(0, 2.2, 0);
    planeGroup.add(beacon);

    this.airplane = planeGroup;
    this.placeAtLngLat(this.airplane, 91.41, 53.735, 580, 1.5);
    this.landmarksGroup.add(this.airplane);
  }

  private createLandmarkModel(lm: AbakanLandmark): THREE.Group {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.stoneTex,
      roughness: 0.6,
      metalness: 0.08,
    });
    const facadeMat = new THREE.MeshStandardMaterial({
      map: this.facadeTex,
      roughness: 0.5,
      metalness: 0.15,
    });
    const glassFacadeMat = new THREE.MeshStandardMaterial({
      map: this.glassFacadeTex,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.55,
    });
    this.glowMaterials.push(glassFacadeMat);

    const goldMat = new THREE.MeshStandardMaterial({
      map: this.goldTex,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.85,
    });

    switch (lm.modelType) {
      case 'cathedral': {
        const base = new THREE.Mesh(new THREE.BoxGeometry(34, 6, 38), stoneMat);
        base.position.y = 3;
        g.add(base);

        const naveA = new THREE.Mesh(new THREE.BoxGeometry(24, 18, 34), stoneMat);
        naveA.position.y = 12;
        g.add(naveA);

        const naveB = new THREE.Mesh(new THREE.BoxGeometry(34, 16, 22), stoneMat);
        naveB.position.y = 11;
        g.add(naveB);

        const mainDrum = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 9, 16), stoneMat);
        mainDrum.position.y = 25;
        g.add(mainDrum);
        const mainDome = new THREE.Mesh(new THREE.SphereGeometry(6.2, 16, 14), goldMat);
        mainDome.scale.set(1, 1.35, 1);
        mainDome.position.y = 32;
        g.add(mainDome);

        const offsets = [
          [-9, -9],
          [9, -9],
          [-9, 9],
          [9, 9],
        ];
        for (const [ox, oz] of offsets) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 6, 12), stoneMat);
          drum.position.set(ox, 22, oz);
          g.add(drum);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 12, 10), goldMat);
          dome.scale.set(1, 1.35, 1);
          dome.position.set(ox, 26.5, oz);
          g.add(dome);
        }

        const tower1 = new THREE.Mesh(new THREE.BoxGeometry(9, 30, 9), stoneMat);
        tower1.position.set(0, 15, -21);
        g.add(tower1);
        const towerTop = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 10, 12), stoneMat);
        towerTop.position.set(0, 34, -21);
        g.add(towerTop);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(3.5, 11, 12), goldMat);
        spire.position.set(0, 44, -21);
        g.add(spire);
        break;
      }

      case 'government': {
        const accentMat = new THREE.MeshStandardMaterial({
          map: this.roofMetalTex,
          roughness: 0.55,
          metalness: 0.3,
        });

        const mainBody = new THREE.Mesh(new THREE.BoxGeometry(72, 22, 20), facadeMat);
        mainBody.position.y = 11;
        g.add(mainBody);

        const leftWing = new THREE.Mesh(new THREE.BoxGeometry(18, 19, 32), facadeMat);
        leftWing.position.set(-27, 9.5, 10);
        g.add(leftWing);

        const rightWing = new THREE.Mesh(new THREE.BoxGeometry(18, 19, 32), facadeMat);
        rightWing.position.set(27, 9.5, 10);
        g.add(rightWing);

        const portico = new THREE.Mesh(new THREE.BoxGeometry(26, 25, 8), stoneMat);
        portico.position.set(0, 12.5, 10);
        g.add(portico);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(74, 2.5, 22), accentMat);
        roof.position.y = 23;
        g.add(roof);

        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 12, 8), goldMat);
        spire.position.set(0, 29, 2);
        g.add(spire);

        const plaza = new THREE.Mesh(
          new THREE.BoxGeometry(62, 1.2, 36),
          new THREE.MeshStandardMaterial({ map: this.plazaTex, roughness: 0.8 })
        );
        plaza.position.set(0, 0.6, 34);
        g.add(plaza);
        const monument = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 11, 10), goldMat);
        monument.position.set(0, 6, 36);
        g.add(monument);
        break;
      }

      case 'museum': {
        const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, 14, 32), stoneMat);
        outerRing.position.y = 7;
        g.add(outerRing);

        const glassDrum = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 18, 32), glassFacadeMat);
        glassDrum.position.y = 11;
        g.add(glassDrum);

        const roofCap = new THREE.Mesh(
          new THREE.ConeGeometry(30, 8, 32),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
        );
        roofCap.position.y = 24;
        g.add(roofCap);
        break;
      }

      case 'stadium': {
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(64, 58, 16, 28, 1, true),
          stoneMat
        );
        bowl.scale.set(1.25, 1, 0.85);
        bowl.position.y = 8;
        g.add(bowl);

        const pitch = new THREE.Mesh(
          new THREE.BoxGeometry(92, 1.6, 62),
          new THREE.MeshStandardMaterial({ map: this.pitchTex, roughness: 0.7 })
        );
        pitch.position.y = 1;
        g.add(pitch);

        const lightCorners = [
          [-68, -46],
          [68, -46],
          [-68, 46],
          [68, 46],
        ];
        const mastMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 });
        const lampMat = this.createGlowMaterial(0xfef08a, 0xfacc15);
        for (const [lx, lz] of lightCorners) {
          const mast = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 36, 8), mastMat);
          mast.position.set(lx, 18, lz);
          g.add(mast);
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 3), lampMat);
          lamp.position.set(lx, 36, lz);
          g.add(lamp);
        }
        break;
      }

      case 'ferris': {
        const legMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5 });
        const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.4, 34, 8), legMat);
        leg1.position.set(-7, 16, 0);
        leg1.rotation.z = -0.22;
        g.add(leg1);
        const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.4, 34, 8), legMat);
        leg2.position.set(7, 16, 0);
        leg2.rotation.z = 0.22;
        g.add(leg2);

        const wheel = new THREE.Group();
        wheel.position.set(0, 30, 0);

        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(22, 1.1, 10, 36),
          this.createGlowMaterial(0x38bdf8, 0x0ea5e9)
        );
        wheel.add(rim);

        const innerRim = new THREE.Mesh(
          new THREE.TorusGeometry(13, 0.6, 8, 24),
          this.createGlowMaterial(0xf472b6, 0xdb2777)
        );
        wheel.add(innerRim);

        const cabinColors = [0x38bdf8, 0xf43f5e, 0xfacc15, 0x34d399, 0xa855f7, 0xfb923c];
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 44, 6), legMat);
          spoke.rotation.z = angle;
          wheel.add(spoke);

          const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(3.5, 4, 3.5),
            this.createGlowMaterial(
              cabinColors[i % cabinColors.length],
              cabinColors[i % cabinColors.length]
            )
          );
          cabin.position.set(Math.cos(angle) * 22, Math.sin(angle) * 22, 0);
          wheel.add(cabin);
        }

        this.ferrisWheel = wheel;
        g.add(wheel);
        break;
      }

      case 'samokhval': {
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(16, 22, 8, 8), stoneMat);
        plinth.position.y = 4;
        g.add(plinth);

        const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 4.8, 26, 8), stoneMat);
        obelisk.position.y = 19;
        g.add(obelisk);

        const crown = new THREE.Mesh(new THREE.OctahedronGeometry(4.2), goldMat);
        crown.position.y = 34;
        g.add(crown);
        break;
      }

      case 'railway': {
        const stationBody = new THREE.Mesh(new THREE.BoxGeometry(64, 15, 18), facadeMat);
        stationBody.position.y = 7.5;
        g.add(stationBody);

        const centralTower = new THREE.Mesh(new THREE.BoxGeometry(16, 24, 20), stoneMat);
        centralTower.position.y = 12;
        g.add(centralTower);

        const platform = new THREE.Mesh(
          new THREE.BoxGeometry(120, 2, 10),
          new THREE.MeshStandardMaterial({ map: this.plazaTex })
        );
        platform.position.set(0, 1, -18);
        g.add(platform);
        break;
      }

      case 'airport': {
        const terminal = new THREE.Mesh(new THREE.BoxGeometry(68, 12, 26), facadeMat);
        terminal.position.y = 6;
        g.add(terminal);

        const glassFront = new THREE.Mesh(new THREE.BoxGeometry(58, 9, 4), glassFacadeMat);
        glassFront.position.set(0, 6, 13);
        g.add(glassFront);

        const tower = new THREE.Mesh(new THREE.CylinderGeometry(3, 4.5, 28, 10), stoneMat);
        tower.position.set(42, 14, -6);
        g.add(tower);

        const cab = new THREE.Mesh(new THREE.CylinderGeometry(6, 4, 6, 12), glassFacadeMat);
        cab.position.set(42, 29, -6);
        g.add(cab);

        const radar = new THREE.Mesh(new THREE.BoxGeometry(7, 2, 1), goldMat);
        radar.position.set(42, 34, -6);
        this.airportRadar = radar;
        g.add(radar);
        break;
      }

      case 'sportcomplex': {
        const arena = new THREE.Mesh(new THREE.BoxGeometry(68, 16, 46), facadeMat);
        arena.position.y = 8;
        g.add(arena);

        const archRoof = new THREE.Mesh(
          new THREE.CylinderGeometry(24, 24, 68, 16, 1, false, 0, Math.PI),
          glassFacadeMat
        );
        archRoof.rotation.z = Math.PI / 2;
        archRoof.position.y = 14;
        g.add(archRoof);
        break;
      }

      case 'bridge': {
        const deck = new THREE.Mesh(
          new THREE.BoxGeometry(18, 3.5, 140),
          new THREE.MeshStandardMaterial({ map: this.plazaTex, roughness: 0.65 })
        );
        deck.rotation.y = -0.55;
        deck.position.y = 7;
        g.add(deck);

        const archMat = this.createGlowMaterial(0x38bdf8, 0x0284c7);
        for (const offset of [-32, 32]) {
          const arch = new THREE.Mesh(new THREE.TorusGeometry(22, 1.4, 8, 24, Math.PI), archMat);
          arch.rotation.y = Math.PI / 2 - 0.55;
          arch.position.set(Math.sin(-0.55) * offset, 8, Math.cos(-0.55) * offset);
          g.add(arch);
        }
        break;
      }

      case 'victory': {
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(20, 4, 20),
          new THREE.MeshStandardMaterial({ map: this.plazaTex })
        );
        base.position.y = 2;
        g.add(base);

        const stele = new THREE.Mesh(new THREE.BoxGeometry(4, 24, 6), stoneMat);
        stele.position.y = 14;
        g.add(stele);

        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(2.5, 6, 10),
          this.createGlowMaterial(0xf97316, 0xff5500)
        );
        flame.position.set(0, 6, 8);
        this.eternalFlame = flame;
        g.add(flame);
        break;
      }

      default: {
        const body = new THREE.Mesh(new THREE.BoxGeometry(36, lm.heightMeters * 0.85, 24), facadeMat);
        body.position.y = (lm.heightMeters * 0.85) / 2;
        g.add(body);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(38, 3, 26), glassFacadeMat);
        cap.position.y = lm.heightMeters * 0.85 + 1.5;
        g.add(cap);
        break;
      }
    }

    return g;
  }

  private buildTrafficPulses(): void {
    const arterialNames = [
      'проспект Ленина',
      'улица Щетинкина',
      'проспект Дружбы Народов',
      'улица Кирова',
      'Трасса Р-257 «Енисей» (Коммунальный мост)',
    ];

    const pulseGeo = new THREE.SphereGeometry(4.5, 8, 8);
    const colors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xf472b6];

    let idx = 0;
    for (const feature of ABAKAN_STREETS_GEOJSON.features) {
      if (feature.geometry.type !== 'LineString') continue;
      const name = (feature.properties?.name as string) || '';
      if (!arterialNames.includes(name)) continue;

      const coords = feature.geometry.coordinates as [number, number][];
      const mercPoints = coords.map(([lng, lat]) => {
        const alt = this.getGroundAltitude(lng, lat) + 5;
        const [lx, lz] = this.toLocalMeters(lng, lat);
        return new THREE.Vector3(lx, alt, lz);
      });

      for (let i = 0; i < 4; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: colors[(idx + i) % colors.length],
        });
        const mesh = new THREE.Mesh(pulseGeo, mat);
        mesh.frustumCulled = false;
        this.trafficGroup.add(mesh);
        this.trafficItems.push({
          points: i % 2 === 0 ? mercPoints : [...mercPoints].reverse(),
          coords: i % 2 === 0 ? coords : [...coords].reverse(),
          mesh,
          progress: i * 0.25,
          speed: 0.08 + (idx % 3) * 0.025,
        });
      }
      idx++;
    }
  }

  private updateTerrainSnapAndAnimations(dt: number, elapsed: number): void {
    // Snap landmarks smoothly onto live DEM terrain elevation
    for (const item of this.placedLandmarks) {
      const groundAlt = this.getGroundAltitude(item.lm.coordinates[0], item.lm.coordinates[1]);
      item.group.position.y = groundAlt + item.extraOffsetAlt;
    }

    if (this.ferrisWheel) {
      this.ferrisWheel.rotation.z += dt * 0.22;
    }
    if (this.airportRadar) {
      this.airportRadar.rotation.y += dt * 1.4;
    }
    if (this.eternalFlame) {
      const s = 1 + Math.sin(elapsed * 8) * 0.14;
      this.eternalFlame.scale.set(1, s, 1);
    }
    if (this.airplane) {
      const angle = elapsed * 0.12;
      const lng = 91.425 + Math.cos(angle) * 0.042;
      const lat = 53.732 + Math.sin(angle) * 0.018;
      this.placeAtLngLat(this.airplane, lng, lat, 580, 1.5);
      this.airplane.rotation.y = -angle + Math.PI / 2;
    }

    if (this.showTraffic) {
      for (const item of this.trafficItems) {
        item.progress = (item.progress + dt * item.speed) % 1;
        const pts = item.points;
        if (pts.length < 2) continue;

        const segFloat = item.progress * (pts.length - 1);
        const segIdx = Math.min(pts.length - 2, Math.floor(segFloat));
        const localT = segFloat - segIdx;
        item.mesh.position.lerpVectors(pts[segIdx], pts[segIdx + 1], localT);

        // Snap traffic Y (height) onto terrain
        const cA = item.coords[segIdx];
        const cB = item.coords[segIdx + 1];
        const lng = cA[0] + (cB[0] - cA[0]) * localT;
        const lat = cA[1] + (cB[1] - cA[1]) * localT;
        item.mesh.position.y = this.getGroundAltitude(lng, lat) + 6;
      }
    }
  }

  render(_gl: WebGLRenderingContext, args: maplibregl.CustomRenderMethodInput): void {
    if (!this.renderer || !this.map) return;

    const dt = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.elapsedTime;
    this.updateTerrainSnapAndAnimations(dt, elapsed);

    // Multiply 64-bit MapLibre mainMatrix * 64-bit local-meters-to-Mercator matrix BEFORE Float32!
    // Prevents building jitter/vanishing from 0.754 + 4e-8 float32 precision loss.
    const m = args.defaultProjectionData.mainMatrix as unknown as ArrayLike<number>;
    const tx = this.originMerc.x;
    const ty = this.originMerc.y;
    const s = this.meterScale;
    const p = new Array<number>(16);
    for (let r = 0; r < 4; r++) {
      p[r] = m[r] * s;
      p[4 + r] = m[8 + r] * s;
      p[8 + r] = -m[4 + r] * s;
      p[12 + r] = m[r] * tx + m[4 + r] * ty + m[12 + r];
    }

    this.camera.projectionMatrix.fromArray(p);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();

    this.renderer.resetState();
    this.renderer.render(this.scene, this.camera);

    if (this.showModels || this.showTraffic) {
      this.map.triggerRepaint();
    }
  }
}
