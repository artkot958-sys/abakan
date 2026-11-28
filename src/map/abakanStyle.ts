import type maplibregl from 'maplibre-gl';
import {
  ABAKAN_BUILDINGS_GEOJSON,
  ABAKAN_DISTRICTS,
  ABAKAN_LANDMARKS,
  ABAKAN_PARKS_GEOJSON,
  ABAKAN_STREETS_GEOJSON,
  ABAKAN_WATER_GEOJSON,
  SAMOKHVAL_TERRAIN_GEOJSON,
} from '../data/abakanGeo';
import type { AtmosphereMode, LayerVisibility, MapStyleMode } from '../types/abakan';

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

export function getThemePalette(atmosphere: AtmosphereMode) {
  if (atmosphere === 'day') {
    return {
      bg: '#e5e9ef',
      water: '#38bdf8',
      waterOutline: '#0284c7',
      park: '#86efac',
      parkOutline: '#22c55e',
      streetPrimary: '#f8fafc',
      streetSecondary: '#cbd5e1',
      streetCasing: '#64748b',
      highway: '#fbbf24',
      buildingLow: '#cbd5e1',
      buildingMid: '#94a3b8',
      buildingHigh: '#60a5fa',
      textColor: '#0f172a',
      textHalo: '#f8fafc',
    };
  }
  if (atmosphere === 'sunset') {
    return {
      bg: '#1c192b',
      water: '#1e3a5f',
      waterOutline: '#fb923c',
      park: '#1e3a2f',
      parkOutline: '#34d399',
      streetPrimary: '#f59e0b',
      streetSecondary: '#6366f1',
      streetCasing: '#0f172a',
      highway: '#fb7185',
      buildingLow: '#334155',
      buildingMid: '#475569',
      buildingHigh: '#c084fc',
      textColor: '#fef3c7',
      textHalo: '#0f172a',
    };
  }
  // night
  return {
    bg: '#090f1d',
    water: '#0c2340',
    waterOutline: '#0ea5e9',
    park: '#0c2922',
    parkOutline: '#10b981',
    streetPrimary: '#38bdf8',
    streetSecondary: '#1e3a5f',
    streetCasing: '#020617',
    highway: '#f59e0b',
    buildingLow: '#1e293b',
    buildingMid: '#26354d',
    buildingHigh: '#0ea5e9',
    textColor: '#f1f5f9',
    textHalo: '#020617',
  };
}

export function buildBaseStyle(
  mode: MapStyleMode,
  atmosphere: AtmosphereMode
): maplibregl.StyleSpecification {
  const p = getThemePalette(atmosphere);

  const sources: Record<string, maplibregl.SourceSpecification> = {
    'abakan-water': { type: 'geojson', data: ABAKAN_WATER_GEOJSON },
    'abakan-terrain': { type: 'geojson', data: SAMOKHVAL_TERRAIN_GEOJSON },
    'abakan-parks': { type: 'geojson', data: ABAKAN_PARKS_GEOJSON },
    'abakan-districts': { type: 'geojson', data: getDistrictsGeoJSON() },
    'abakan-district-centers': { type: 'geojson', data: getDistrictCentersGeoJSON() },
    'abakan-streets': { type: 'geojson', data: ABAKAN_STREETS_GEOJSON },
    'abakan-buildings': { type: 'geojson', data: ABAKAN_BUILDINGS_GEOJSON },
    'abakan-landmarks': { type: 'geojson', data: getLandmarksGeoJSON() },
  };

  if (mode === 'satellite') {
    sources['esri-satellite'] = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{x}/{y}',
      ],
      tileSize: 256,
      attribution: 'Esri World Imagery',
    };
  }

  if (mode === 'osm3d') {
    sources['osm-raster'] = {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    };
    sources['openfreemap'] = {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
    };
  }

  const layers: maplibregl.LayerSpecification[] = [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': p.bg },
    },
  ];

  if (mode === 'satellite') {
    layers.push({
      id: 'satellite-tiles',
      type: 'raster',
      source: 'esri-satellite',
      paint: {
        'raster-opacity': atmosphere === 'night' ? 0.52 : atmosphere === 'sunset' ? 0.78 : 0.95,
        'raster-saturation': atmosphere === 'night' ? -0.35 : 0.05,
      },
    });
  }

  if (mode === 'osm3d') {
    layers.push({
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm-raster',
      paint: {
        'raster-opacity': atmosphere === 'night' ? 0.32 : atmosphere === 'sunset' ? 0.55 : 0.85,
        'raster-saturation': atmosphere === 'night' ? -0.5 : -0.1,
      },
    });
  }

  // Built-in rivers & water bodies (especially helpful in Digital mode or when OSM tiles are loading)
  layers.push(
    {
      id: 'abakan-water-fill',
      type: 'fill',
      source: 'abakan-water',
      paint: {
        'fill-color': p.water,
        'fill-opacity': mode === 'digital' ? 0.92 : 0.35,
      },
    },
    {
      id: 'abakan-water-outline',
      type: 'line',
      source: 'abakan-water',
      paint: {
        'line-color': p.waterOutline,
        'line-width': 1.5,
        'line-opacity': mode === 'digital' ? 0.75 : 0.45,
      },
    },
    {
      id: 'abakan-parks-fill',
      type: 'fill',
      source: 'abakan-parks',
      paint: {
        'fill-color': p.park,
        'fill-opacity': mode === 'digital' ? 0.75 : 0.25,
      },
    },
    {
      id: 'abakan-parks-outline',
      type: 'line',
      source: 'abakan-parks',
      paint: {
        'line-color': p.parkOutline,
        'line-width': 1.5,
        'line-opacity': 0.55,
      },
    },
    // Districts polygon highlight
    {
      id: 'abakan-districts-fill',
      type: 'fill',
      source: 'abakan-districts',
      paint: {
        'fill-color': ['get', 'color'],
        'fill-opacity': 0.1,
      },
    },
    {
      id: 'abakan-districts-line',
      type: 'line',
      source: 'abakan-districts',
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 1.8,
        'line-dasharray': [3, 2],
        'line-opacity': 0.65,
      },
    },
    // Samokhval Mountain 3D relief
    {
      id: 'abakan-terrain-3d',
      type: 'fill-extrusion',
      source: 'abakan-terrain',
      paint: {
        'fill-extrusion-color': ['get', 'color'],
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': ['get', 'base'],
        'fill-extrusion-opacity': mode === 'digital' ? 0.88 : 0.48,
      },
    },
    // Streets & Railways
    {
      id: 'abakan-streets-casing',
      type: 'line',
      source: 'abakan-streets',
      filter: ['!=', ['get', 'kind'], 'railway'],
      paint: {
        'line-color': p.streetCasing,
        'line-width': [
          'match',
          ['get', 'kind'],
          'primary',
          7,
          'highway',
          8,
          'runway',
          14,
          4.5,
        ],
        'line-opacity': mode === 'digital' ? 0.85 : 0.35,
      },
    },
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
          p.highway,
          'runway',
          '#64748b',
          p.streetSecondary,
        ],
        'line-width': [
          'match',
          ['get', 'kind'],
          'primary',
          3.8,
          'highway',
          4.5,
          'runway',
          10,
          2,
        ],
        'line-opacity': mode === 'digital' ? 0.92 : 0.6,
      },
    },
    {
      id: 'abakan-railway-line',
      type: 'line',
      source: 'abakan-streets',
      filter: ['==', ['get', 'kind'], 'railway'],
      paint: {
        'line-color': '#f43f5e',
        'line-width': 2.5,
        'line-dasharray': [2, 2],
        'line-opacity': 0.85,
      },
    }
  );

  // Real OpenFreeMap 3D buildings layer when in osm3d mode
  if (mode === 'osm3d') {
    layers.push({
      id: 'osm-buildings-3d',
      type: 'fill-extrusion',
      source: 'openfreemap',
      'source-layer': 'building',
      minzoom: 12.5,
      paint: {
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'render_height'], 12],
          0,
          p.buildingLow,
          20,
          p.buildingMid,
          45,
          p.buildingHigh,
        ],
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.88,
      },
    });
  }

  // Built-in / Overpass-hydrated Abakan 3D buildings layer
  layers.push({
    id: 'abakan-buildings-3d',
    type: 'fill-extrusion',
    source: 'abakan-buildings',
    paint: {
      'fill-extrusion-color': [
        'interpolate',
        ['linear'],
        ['get', 'height'],
        5,
        p.buildingLow,
        22,
        p.buildingMid,
        38,
        p.buildingHigh,
      ],
      'fill-extrusion-height': ['get', 'height'],
      'fill-extrusion-base': ['coalesce', ['get', 'base'], 0],
      'fill-extrusion-opacity': mode === 'osm3d' ? 0.42 : mode === 'satellite' ? 0.65 : 0.9,
    },
  });

  // District labels
  layers.push({
    id: 'abakan-district-labels',
    type: 'symbol',
    source: 'abakan-district-centers',
    layout: {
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

  // Landmark points & labels
  layers.push(
    {
      id: 'abakan-landmarks-circle',
      type: 'circle',
      source: 'abakan-landmarks',
      paint: {
        'circle-radius': 6,
        'circle-color': '#38bdf8',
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
        'text-offset': [0, 1.4],
        'text-anchor': 'top',
        'text-optional': true,
      },
      paint: {
        'text-color': p.textColor,
        'text-halo-color': p.textHalo,
        'text-halo-width': 2,
      },
    }
  );

  return {
    version: 8,
    sources,
    layers,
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

  setVis('abakan-streets-casing', vis.streets);
  setVis('abakan-streets-line', vis.streets);
  setVis('abakan-railway-line', vis.streets);

  setVis('abakan-water-fill', vis.riversAndRelief);
  setVis('abakan-water-outline', vis.riversAndRelief);
  setVis('abakan-terrain-3d', vis.riversAndRelief);
  setVis('abakan-parks-fill', vis.riversAndRelief);
  setVis('abakan-parks-outline', vis.riversAndRelief);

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

  // Cap query box size so Overpass stays fast
  const latSpan = Math.min(0.035, n - s);
  const lonSpan = Math.min(0.055, e - w);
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
    const floors = levelsRaw > 0 ? levelsRaw : heightRaw > 0 ? Math.max(1, Math.round(heightRaw / 3.1)) : 3;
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
