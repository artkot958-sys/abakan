import type maplibregl from 'maplibre-gl';
import {
  ABAKAN_DISTRICTS,
  ABAKAN_LANDMARKS,
  ABAKAN_STREETS_GEOJSON,
} from '../data/abakanGeo';
import type { AtmosphereMode, LayerVisibility, MapStyleMode } from '../types/abakan';

export const EMPTY_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export function getLandmarksGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ABAKAN_LANDMARKS.map((lm) => ({
      type: 'Feature',
      properties: {
        id: lm.id,
        name: lm.shortName,
        fullName: lm.name,
        category: lm.category,
      },
      geometry: {
        type: 'Point',
        coordinates: lm.coordinates,
      },
    })),
  };
}

export function getDistrictsGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ABAKAN_DISTRICTS.map((d) => ({
      type: 'Feature',
      properties: {
        id: d.id,
        name: d.name,
        color: d.color,
        type: d.type,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[...d.polygon, d.polygon[0]]],
      },
    })),
  };
}

export function getDistrictCentersGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ABAKAN_DISTRICTS.map((d) => ({
      type: 'Feature',
      properties: {
        id: d.id,
        name: d.name,
        color: d.color,
      },
      geometry: {
        type: 'Point',
        coordinates: d.center,
      },
    })),
  };
}

export function getSkySpec(atmosphere: AtmosphereMode): maplibregl.SkySpecification {
  if (atmosphere === 'day') {
    return {
      'sky-color': '#60a5fa',
      'sky-horizon-blend': 0.55,
      'horizon-color': '#dbeafe',
      'horizon-fog-blend': 0.65,
      'fog-color': '#cbd5e1',
      'fog-ground-blend': 0.35,
      'atmosphere-blend': 0.75,
    };
  }
  if (atmosphere === 'sunset') {
    return {
      'sky-color': '#312e81',
      'sky-horizon-blend': 0.6,
      'horizon-color': '#fb923c',
      'horizon-fog-blend': 0.7,
      'fog-color': '#7c2d12',
      'fog-ground-blend': 0.35,
      'atmosphere-blend': 0.85,
    };
  }
  return {
    'sky-color': '#020617',
    'sky-horizon-blend': 0.55,
    'horizon-color': '#1e293b',
    'horizon-fog-blend': 0.7,
    'fog-color': '#0f172a',
    'fog-ground-blend': 0.4,
    'atmosphere-blend': 0.85,
  };
}

export function getLightSpec(atmosphere: AtmosphereMode): maplibregl.LightSpecification {
  if (atmosphere === 'day') {
    return {
      anchor: 'viewport',
      color: '#fffbeb',
      intensity: 0.65,
      position: [1.4, 195, 42],
    };
  }
  if (atmosphere === 'sunset') {
    return {
      anchor: 'viewport',
      color: '#fdba74',
      intensity: 0.75,
      position: [1.5, 255, 24],
    };
  }
  return {
    anchor: 'viewport',
    color: '#93c5fd',
    intensity: 0.5,
    position: [1.2, 160, 50],
  };
}

export function getThemePalette(atmosphere: AtmosphereMode, mode: MapStyleMode) {
  if (mode === 'satellite') {
    return {
      bg: '#101820',
      buildingLow: atmosphere === 'night' ? '#334155' : '#e2e8f0',
      buildingMid: atmosphere === 'night' ? '#475569' : '#cbd5e1',
      buildingHigh: atmosphere === 'night' ? '#38bdf8' : '#93c5fd',
      streetPrimary: '#fbbf24',
      streetSecondary: '#94a3b8',
      textColor: '#ffffff',
      textHalo: '#0f172a',
    };
  }
  if (mode === 'digital') {
    return {
      bg: '#070d18',
      buildingLow: '#1e293b',
      buildingMid: '#1d4ed8',
      buildingHigh: '#38bdf8',
      streetPrimary: '#38bdf8',
      streetSecondary: '#1e3a5f',
      textColor: '#e0f2fe',
      textHalo: '#020617',
    };
  }
  // osm3d
  if (atmosphere === 'day') {
    return {
      bg: '#e2e8f0',
      buildingLow: '#e2e8f0',
      buildingMid: '#cbd5e1',
      buildingHigh: '#60a5fa',
      streetPrimary: '#f59e0b',
      streetSecondary: '#94a3b8',
      textColor: '#0f172a',
      textHalo: '#ffffff',
    };
  }
  if (atmosphere === 'sunset') {
    return {
      bg: '#1e1b2e',
      buildingLow: '#475569',
      buildingMid: '#64748b',
      buildingHigh: '#f97316',
      streetPrimary: '#fb923c',
      streetSecondary: '#6366f1',
      textColor: '#fef3c7',
      textHalo: '#0f172a',
    };
  }
  return {
    bg: '#090f1d',
    buildingLow: '#1e293b',
    buildingMid: '#334155',
    buildingHigh: '#38bdf8',
    streetPrimary: '#38bdf8',
    streetSecondary: '#334155',
    textColor: '#f1f5f9',
    textHalo: '#020617',
  };
}

export function buildBaseStyle(
  mode: MapStyleMode,
  atmosphere: AtmosphereMode
): maplibregl.StyleSpecification {
  const p = getThemePalette(atmosphere, mode);

  const cartoTileUrl =
    mode === 'digital' || atmosphere === 'night'
      ? 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'
      : 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png';

  const sources: Record<string, maplibregl.SourceSpecification> = {
    'terrain-dem': {
      type: 'raster-dem',
      tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 15,
      encoding: 'terrarium',
      attribution: '© AWS Terrain Tiles',
    },
    openfreemap: {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
    },
    'esri-satellite': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Esri World Imagery',
    },
    'carto-basemap': {
      type: 'raster',
      tiles: [cartoTileUrl],
      tileSize: 256,
      attribution: '© OpenStreetMap · CARTO',
    },
    'abakan-districts': { type: 'geojson', data: getDistrictsGeoJSON() },
    'abakan-district-centers': { type: 'geojson', data: getDistrictCentersGeoJSON() },
    'abakan-streets': { type: 'geojson', data: ABAKAN_STREETS_GEOJSON },
    'abakan-buildings-custom': { type: 'geojson', data: EMPTY_GEOJSON },
    'abakan-landmarks': { type: 'geojson', data: getLandmarksGeoJSON() },
  };

  const layers: maplibregl.LayerSpecification[] = [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': p.bg },
    },
  ];

  // Textured Ground Basemap Layer (Always textured!)
  if (mode === 'satellite') {
    layers.push({
      id: 'satellite-tiles',
      type: 'raster',
      source: 'esri-satellite',
      paint: {
        'raster-opacity': atmosphere === 'night' ? 0.58 : atmosphere === 'sunset' ? 0.85 : 1.0,
        'raster-saturation': atmosphere === 'night' ? -0.35 : 0.1,
        'raster-contrast': 0.08,
      },
    });
  } else {
    layers.push({
      id: 'carto-tiles',
      type: 'raster',
      source: 'carto-basemap',
      paint: {
        'raster-opacity': mode === 'digital' ? 0.82 : 0.98,
        'raster-saturation': mode === 'digital' ? -0.2 : 0.05,
      },
    });
  }

  // Natural 3D Hillshade relief from AWS Terrarium DEM
  layers.push({
    id: 'abakan-hillshade',
    type: 'hillshade',
    source: 'terrain-dem',
    paint: {
      'hillshade-exaggeration': 0.45,
      'hillshade-shadow-color': '#0f172a',
      'hillshade-highlight-color': atmosphere === 'sunset' ? '#fdba74' : '#ffffff',
      'hillshade-accent-color': '#334155',
    },
  });

  // Optional district boundaries (off by default, toggleable in Layers)
  layers.push(
    {
      id: 'abakan-districts-fill',
      type: 'fill',
      source: 'abakan-districts',
      layout: { visibility: 'none' },
      paint: {
        'fill-color': ['get', 'color'],
        'fill-opacity': 0.14,
      },
    },
    {
      id: 'abakan-districts-line',
      type: 'line',
      source: 'abakan-districts',
      layout: { visibility: 'none' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 2,
        'line-dasharray': [3, 2],
        'line-opacity': 0.75,
      },
    }
  );

  // Arterial highlights & railway
  layers.push(
    {
      id: 'abakan-streets-line',
      type: 'line',
      source: 'abakan-streets',
      filter: ['!=', ['get', 'kind'], 'railway'],
      paint: {
        'line-color': [
          'match',
          ['get', 'kind'],
          'primary',
          p.streetPrimary,
          'highway',
          '#f59e0b',
          p.streetSecondary,
        ],
        'line-width': ['match', ['get', 'kind'], 'primary', 2.8, 'highway', 3.4, 1.5],
        'line-opacity': mode === 'digital' ? 0.72 : 0.32,
      },
    },
    {
      id: 'abakan-railway-line',
      type: 'line',
      source: 'abakan-streets',
      filter: ['==', ['get', 'kind'], 'railway'],
      paint: {
        'line-color': '#f43f5e',
        'line-width': 2.2,
        'line-dasharray': [2, 2],
        'line-opacity': 0.75,
      },
    }
  );

  // REAL OpenStreetMap 3D buildings from OpenFreeMap across ALL modes!
  layers.push({
    id: 'osm-buildings-3d',
    type: 'fill-extrusion',
    source: 'openfreemap',
    'source-layer': 'building',
    minzoom: 12,
    filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-color': [
        'interpolate',
        ['linear'],
        ['coalesce', ['get', 'render_height'], 10],
        0,
        p.buildingLow,
        18,
        p.buildingMid,
        36,
        p.buildingHigh,
      ],
      'fill-extrusion-height': [
        'interpolate',
        ['linear'],
        ['zoom'],
        12,
        0,
        13,
        ['coalesce', ['get', 'render_height'], 10],
      ],
      'fill-extrusion-base': [
        'interpolate',
        ['linear'],
        ['zoom'],
        12,
        0,
        13,
        ['coalesce', ['get', 'render_min_height'], 0],
      ],
      'fill-extrusion-vertical-gradient': true,
      'fill-extrusion-opacity': mode === 'satellite' ? 0.84 : 0.92,
    },
  });

  // Optional Overpass Live-Loaded detailed buildings override layer
  layers.push({
    id: 'abakan-buildings-3d',
    type: 'fill-extrusion',
    source: 'abakan-buildings-custom',
    paint: {
      'fill-extrusion-color': [
        'interpolate',
        ['linear'],
        ['get', 'height'],
        4,
        p.buildingLow,
        18,
        p.buildingMid,
        35,
        p.buildingHigh,
      ],
      'fill-extrusion-height': ['get', 'height'],
      'fill-extrusion-base': ['coalesce', ['get', 'base'], 0],
      'fill-extrusion-vertical-gradient': true,
      'fill-extrusion-opacity': 0.92,
    },
  });

  // District labels (hidden unless districts toggled on)
  layers.push({
    id: 'abakan-district-labels',
    type: 'symbol',
    source: 'abakan-district-centers',
    layout: {
      visibility: 'none',
      'text-field': ['get', 'name'],
      'text-size': 12,
      'text-transform': 'uppercase',
      'text-letter-spacing': 0.08,
      'text-allow-overlap': false,
    },
    paint: {
      'text-color': ['get', 'color'],
      'text-halo-color': p.textHalo,
      'text-halo-width': 2,
    },
  });

  // Landmark pins & labels
  layers.push(
    {
      id: 'abakan-landmarks-circle',
      type: 'circle',
      source: 'abakan-landmarks',
      paint: {
        'circle-radius': 6,
        'circle-color': '#0ea5e9',
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 2,
      },
    },
    {
      id: 'abakan-landmarks-label',
      type: 'symbol',
      source: 'abakan-landmarks',
      layout: {
        'text-field': ['get', 'name'],
        'text-size': 12,
        'text-offset': [0, 1.3],
        'text-anchor': 'top',
        'text-optional': true,
      },
      paint: {
        'text-color': p.textColor,
        'text-halo-color': p.textHalo,
        'text-halo-width': 2.2,
      },
    }
  );

  return {
    version: 8,
    sources,
    layers,
    terrain: {
      source: 'terrain-dem',
      exaggeration: 1.4,
    },
    sky: getSkySpec(atmosphere),
    light: getLightSpec(atmosphere),
  };
}

export function applyLayerVisibility(map: maplibregl.Map, vis: LayerVisibility): void {
  const setVis = (id: string, visible: boolean) => {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    }
  };

  setVis('abakan-buildings-3d', vis.buildings3D);
  setVis('osm-buildings-3d', vis.buildings3D);

  setVis('abakan-districts-fill', vis.districts);
  setVis('abakan-districts-line', vis.districts);
  setVis('abakan-district-labels', vis.districts && vis.labels);

  setVis('abakan-streets-line', vis.streets);
  setVis('abakan-railway-line', vis.streets);

  setVis('abakan-hillshade', vis.riversAndRelief);
  if (vis.riversAndRelief) {
    if (!map.getTerrain() && map.getSource('terrain-dem')) {
      map.setTerrain({ source: 'terrain-dem', exaggeration: 1.4 });
    }
  } else if (map.getTerrain()) {
    map.setTerrain(null);
  }

  setVis('abakan-landmarks-circle', vis.labels);
  setVis('abakan-landmarks-label', vis.labels);
}

// Live OpenStreetMap Overpass query for real Abakan building footprints in browser
export async function fetchLiveOsmBuildings(
  bounds: maplibregl.LngLatBounds
): Promise<GeoJSON.FeatureCollection> {
  const s = Math.max(53.67, bounds.getSouth());
  const w = Math.max(91.34, bounds.getWest());
  const n = Math.min(53.78, bounds.getNorth());
  const e = Math.min(91.54, bounds.getEast());

  const latSpan = Math.min(0.03, n - s);
  const lonSpan = Math.min(0.05, e - w);
  const cLat = (s + n) / 2;
  const cLon = (w + e) / 2;
  const bbox = `${(cLat - latSpan / 2).toFixed(5)},${(cLon - lonSpan / 2).toFixed(5)},${(
    cLat +
    latSpan / 2
  ).toFixed(5)},${(cLon + lonSpan / 2).toFixed(5)}`;

  const query = `[out:json][timeout:20];(way["building"](${bbox}););out body;>;out skel qt;`;
  const resp = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: `data=${encodeURIComponent(query)}`,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  if (!resp.ok) {
    throw new Error(`Overpass HTTP ${resp.status}`);
  }

  const data = (await resp.json()) as {
    elements: Array<{
      type: 'node' | 'way';
      id: number;
      lat?: number;
      lon?: number;
      nodes?: number[];
      tags?: Record<string, string>;
    }>;
  };

  const nodeMap = new Map<number, [number, number]>();
  for (const el of data.elements) {
    if (el.type === 'node' && el.lon !== undefined && el.lat !== undefined) {
      nodeMap.set(el.id, [el.lon, el.lat]);
    }
  }

  const features: GeoJSON.Feature[] = [];
  for (const el of data.elements) {
    if (el.type !== 'way' || !el.nodes || el.nodes.length < 4) continue;
    const coords: [number, number][] = [];
    for (const nid of el.nodes) {
      const pt = nodeMap.get(nid);
      if (pt) coords.push(pt);
    }
    if (coords.length < 4) continue;
    if (
      coords[0][0] !== coords[coords.length - 1][0] ||
      coords[0][1] !== coords[coords.length - 1][1]
    ) {
      coords.push(coords[0]);
    }

    const tags = el.tags ?? {};
    const levelsRaw = Number(tags['building:levels'] || 0);
    const heightRaw = Number(String(tags['height'] || '').replace(/[^\d.]/g, ''));
    const floors =
      levelsRaw > 0 ? levelsRaw : heightRaw > 0 ? Math.max(1, Math.round(heightRaw / 3.1)) : 3;
    const height = heightRaw > 0 ? heightRaw : floors * 3.2;

    const street = tags['addr:street'] || '';
    const house = tags['addr:housenumber'] || '';
    const addr = street && house ? `${street}, ${house}` : street || undefined;
    const name = tags['name'] || (addr ? `Здание: ${addr}` : `Здание OSM #${el.id}`);

    features.push({
      type: 'Feature',
      id: el.id,
      properties: {
        id: `osm-${el.id}`,
        name,
        address: addr,
        district: 'OpenStreetMap (реальная застройка)',
        height: Math.round(height * 10) / 10,
        base: 0,
        floors,
        kind: tags['building'] || 'yes',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [coords],
      },
    });
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}
