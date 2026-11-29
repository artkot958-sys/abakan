import type maplibregl from 'maplibre-gl';
import { ABAKAN_DISTRICTS, ABAKAN_LANDMARKS } from '../data/abakanGeo';
import type { BuildingCategory, OsmBuildingData } from './threeCityBuilder';
import type { StreetPropItem } from './threePropsBuilder';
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
      'sky-color': '#7dd3fc',
      'sky-horizon-blend': 0.5,
      'horizon-color': '#e0f2fe',
      'horizon-fog-blend': 0.65,
      'fog-color': '#dbe4ee',
      'fog-ground-blend': 0.3,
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

function getPalette(atmosphere: AtmosphereMode, mode: MapStyleMode) {
  if (mode === 'digital') {
    return {
      bg: '#060c18',
      residentialLand: '#0b1324',
      industrialLand: '#0e172a',
      park: '#0a2622',
      parkOutline: '#10b981',
      water: '#082647',
      waterOutline: '#0ea5e9',
      roadCasing: '#020617',
      roadMinor: '#1b2b47',
      roadSecondary: '#223a60',
      roadPrimary: '#0c4a6e',
      roadCenterline: '#38bdf8',
      pathColor: '#1e293b',
      railBed: '#0f172a',
      railDash: '#f43f5e',
      bridgeCasing: '#38bdf8',
      runway: '#1e293b',
      buildingLow: '#17253b',
      buildingMid: '#1d4ed8',
      buildingHigh: '#38bdf8',
      textColor: '#e0f2fe',
      textHalo: '#020617',
      roadLabelColor: '#7dd3fc',
    };
  }

  if (mode === 'satellite' || mode === 'google3d') {
    return {
      bg: '#101820',
      residentialLand: 'transparent',
      industrialLand: 'rgba(51,65,85,0.22)',
      park: 'rgba(16,185,129,0.12)',
      parkOutline: '#10b981',
      water: 'rgba(14,165,233,0.2)',
      waterOutline: '#38bdf8',
      roadCasing: mode === 'google3d' ? '#1e293b' : '#0f172a',
      roadMinor: mode === 'google3d' ? 'rgba(51,65,85,0.65)' : '#334155',
      roadSecondary: mode === 'google3d' ? 'rgba(71,85,105,0.72)' : '#475569',
      roadPrimary: mode === 'google3d' ? '#334155' : '#334155',
      roadCenterline: '#fbbf24',
      pathColor: '#cbd5e1',
      railBed: '#1e293b',
      railDash: '#f43f5e',
      bridgeCasing: '#e2e8f0',
      runway: '#1e293b',
      buildingLow: atmosphere === 'night' ? '#334155' : '#e2e8f0',
      buildingMid: atmosphere === 'night' ? '#475569' : '#cbd5e1',
      buildingHigh: atmosphere === 'night' ? '#38bdf8' : '#93c5fd',
      textColor: '#ffffff',
      textHalo: '#0f172a',
      roadLabelColor: '#f8fafc',
    };
  }

  if (atmosphere === 'day') {
    return {
      bg: '#dce4d8',
      residentialLand: '#e5e7eb',
      industrialLand: '#d1d5db',
      park: '#b4dfb9',
      parkOutline: '#74bd87',
      water: '#75bdf4',
      waterOutline: '#3b9be3',
      roadCasing: '#94a3b8',
      roadMinor: '#f8fafc',
      roadSecondary: '#f1f5f9',
      roadPrimary: '#475569',
      roadCenterline: '#fbbf24',
      pathColor: '#cbd5e1',
      railBed: '#64748b',
      railDash: '#f8fafc',
      bridgeCasing: '#475569',
      runway: '#334155',
      buildingLow: '#e8e0d5',
      buildingMid: '#cbd5e1',
      buildingHigh: '#60a5fa',
      textColor: '#0f172a',
      textHalo: '#ffffff',
      roadLabelColor: '#1e293b',
    };
  }

  if (atmosphere === 'sunset') {
    return {
      bg: '#1c1f2e',
      residentialLand: '#222638',
      industrialLand: '#272b3f',
      park: '#1b3532',
      parkOutline: '#2dd4bf',
      water: '#1a365d',
      waterOutline: '#38bdf8',
      roadCasing: '#0f172a',
      roadMinor: '#334155',
      roadSecondary: '#475569',
      roadPrimary: '#3b4259',
      roadCenterline: '#fb923c',
      pathColor: '#475569',
      railBed: '#1e293b',
      railDash: '#fda4af',
      bridgeCasing: '#f97316',
      runway: '#1e293b',
      buildingLow: '#475569',
      buildingMid: '#64748b',
      buildingHigh: '#f97316',
      textColor: '#fef3c7',
      textHalo: '#0f172a',
      roadLabelColor: '#fed7aa',
    };
  }

  return {
    bg: '#0b111e',
    residentialLand: '#111829',
    industrialLand: '#141d30',
    park: '#0e2824',
    parkOutline: '#10b981',
    water: '#09223f',
    waterOutline: '#0ea5e9',
    roadCasing: '#020617',
    roadMinor: '#1e293b',
    roadSecondary: '#293548',
    roadPrimary: '#334155',
    roadCenterline: '#38bdf8',
    pathColor: '#1e293b',
    railBed: '#0f172a',
    railDash: '#f43f5e',
    bridgeCasing: '#38bdf8',
    runway: '#1e293b',
    buildingLow: '#1e293b',
    buildingMid: '#334155',
    buildingHigh: '#38bdf8',
    textColor: '#f1f5f9',
    textHalo: '#020617',
    roadLabelColor: '#bae6fd',
  };
}

export function buildBaseStyle(
  mode: MapStyleMode,
  atmosphere: AtmosphereMode
): maplibregl.StyleSpecification {
  const p = getPalette(atmosphere, mode);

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
    'abakan-districts': { type: 'geojson', data: getDistrictsGeoJSON() },
    'abakan-district-centers': { type: 'geojson', data: getDistrictCentersGeoJSON() },
    'abakan-buildings-custom': { type: 'geojson', data: EMPTY_GEOJSON },
    'abakan-landmarks': { type: 'geojson', data: getLandmarksGeoJSON() },
  };

  if (mode === 'satellite') {
    sources['esri-satellite'] = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Esri World Imagery',
    };
  } else if (mode === 'google3d') {
    sources['google-satellite'] = {
      type: 'raster',
      tiles: [
        'https://mt0.google.com/vt/lyrs=s&hl=ru&x={x}&y={y}&z={z}',
        'https://mt1.google.com/vt/lyrs=s&hl=ru&x={x}&y={y}&z={z}',
        'https://mt2.google.com/vt/lyrs=s&hl=ru&x={x}&y={y}&z={z}',
        'https://mt3.google.com/vt/lyrs=s&hl=ru&x={x}&y={y}&z={z}',
      ],
      tileSize: 256,
      maxzoom: 20,
      attribution: '© Google Maps',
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
        'raster-opacity': atmosphere === 'night' ? 0.55 : atmosphere === 'sunset' ? 0.85 : 0.96,
        'raster-saturation': atmosphere === 'night' ? -0.35 : 0.05,
      },
    });
  } else if (mode === 'google3d') {
    layers.push({
      id: 'google-satellite-tiles',
      type: 'raster',
      source: 'google-satellite',
      paint: {
        'raster-opacity': atmosphere === 'night' ? 0.52 : atmosphere === 'sunset' ? 0.88 : 0.98,
        'raster-saturation': atmosphere === 'night' ? -0.3 : 0.12,
        'raster-contrast': 0.08,
      },
    });
  } else {
    layers.push(
      {
        id: 'landuse-residential',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood']]],
        paint: { 'fill-color': p.residentialLand },
      },
      {
        id: 'landuse-industrial',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'landuse',
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['industrial', 'commercial', 'railway', 'military']],
        ],
        paint: { 'fill-color': p.industrialLand },
      },
      {
        id: 'landcover-wood-park',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass', 'park']]],
        paint: {
          'fill-color': p.park,
          'fill-opacity': 0.65,
        },
      },
      {
        id: 'park-areas',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'park',
        paint: {
          'fill-color': p.park,
          'fill-opacity': 0.9,
        },
      },
      {
        id: 'park-outline',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'park',
        paint: {
          'line-color': p.parkOutline,
          'line-width': 1.2,
          'line-opacity': 0.65,
        },
      }
    );
  }

  layers.push({
    id: 'abakan-hillshade',
    type: 'hillshade',
    source: 'terrain-dem',
    paint: {
      'hillshade-exaggeration': mode === 'satellite' || mode === 'google3d' ? 0.35 : 0.25,
      'hillshade-shadow-color': '#0f172a',
      'hillshade-highlight-color': atmosphere === 'sunset' ? '#fdba74' : '#ffffff',
      'hillshade-accent-color': '#64748b',
    },
  });

  if (mode !== 'satellite' && mode !== 'google3d') {
    layers.push(
      {
        id: 'water-polygons',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'water',
        paint: {
          'fill-color': p.water,
          'fill-opacity': 0.95,
        },
      },
      {
        id: 'water-outline',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'water',
        paint: {
          'line-color': p.waterOutline,
          'line-width': 1.5,
          'line-opacity': 0.7,
        },
      },
      {
        id: 'waterway-lines',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'waterway',
        paint: {
          'line-color': p.water,
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.5, 15, 5],
        },
      }
    );
  }

  // Airport Runways & Taxiways
  layers.push(
    {
      id: 'aeroway-apron',
      type: 'fill',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'apron'],
      paint: { 'fill-color': p.industrialLand, 'fill-opacity': 0.9 },
    },
    {
      id: 'aeroway-taxiway',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'taxiway'],
      paint: {
        'line-color': p.runway,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 16, 10],
      },
    },
    {
      id: 'aeroway-runway',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'runway'],
      paint: {
        'line-color': p.runway,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 15, 22],
      },
    },
    {
      id: 'aeroway-runway-marking',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'runway'],
      paint: {
        'line-color': '#f8fafc',
        'line-width': 1.5,
        'line-dasharray': [4, 4],
      },
    }
  );

  // Clean, smooth vector roads (zero pixelated line-pattern!)
  layers.push(
    {
      id: 'roads-paths',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: ['in', ['get', 'class'], ['literal', ['path', 'track']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.pathColor,
        'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 0.9, 17, 2.8],
        'line-dasharray': [2, 1.5],
        'line-opacity': 0.85,
      },
    },
    {
      id: 'roads-service-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: ['==', ['get', 'class'], 'service'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 1.8, 17, 6],
      },
    },
    {
      id: 'roads-service-fill',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: ['==', ['get', 'class'], 'service'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadMinor,
        'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 1, 17, 4],
      },
    },
    {
      id: 'roads-minor-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 12.2,
      filter: ['==', ['get', 'class'], 'minor'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2.4, 16, 10, 18, 18],
      },
    },
    {
      id: 'roads-minor-fill',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 12.2,
      filter: ['==', ['get', 'class'], 'minor'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadMinor,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.4, 16, 7.5, 18, 14],
      },
    },
    {
      id: 'roads-secondary-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['tertiary', 'secondary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.6, 14, 7.5, 17, 17],
      },
    },
    {
      id: 'roads-secondary-fill',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['tertiary', 'secondary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadSecondary,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.6, 14, 5.2, 17, 13.5],
      },
    },
    {
      id: 'roads-secondary-divider',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 14,
      filter: ['==', ['get', 'class'], 'secondary'],
      paint: {
        'line-color': p.roadCenterline,
        'line-width': 1,
        'line-dasharray': [4, 4],
        'line-opacity': 0.55,
      },
    },
    {
      id: 'roads-primary-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['primary', 'trunk', 'motorway']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.8, 14, 10, 17, 22],
      },
    },
    {
      id: 'roads-primary-fill',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['primary', 'trunk', 'motorway']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': p.roadPrimary,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.4, 14, 7.5, 17, 18],
      },
    },
    {
      id: 'roads-primary-centerline',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 12.5,
      filter: ['in', ['get', 'class'], ['literal', ['primary', 'trunk', 'motorway']]],
      paint: {
        'line-color': p.roadCenterline,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, 0.8, 16, 1.8],
        'line-opacity': 0.9,
      },
    },
    {
      id: 'roads-bridges-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['all', ['==', ['get', 'brunnel'], 'bridge'], ['!=', ['get', 'class'], 'rail']],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': p.bridgeCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 4, 16, 14],
        'line-gap-width': 2,
      },
    },
    {
      id: 'roads-rail-bed',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'class'], 'rail'],
      paint: {
        'line-color': p.railBed,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 16, 5.5],
      },
    },
    {
      id: 'roads-rail-ties',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'class'], 'rail'],
      paint: {
        'line-color': p.railDash,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.2, 16, 3],
        'line-dasharray': [2.5, 2.5],
      },
    }
  );

  // Districts (hidden by default)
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

  // Clean architectural fallback 3D buildings (used at citywide zoom or outside Three.js detail sector)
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
      'fill-extrusion-opacity': 0.9,
    },
  });

  // Invisible click-pick layer for Overpass Three.js buildings (height 0.05m so clicks inspect them!)
  layers.push({
    id: 'abakan-buildings-pick',
    type: 'fill',
    source: 'abakan-buildings-custom',
    paint: {
      'fill-color': '#000000',
      'fill-opacity': 0.01,
    },
  });

  // Clean spaced street labels
  layers.push({
    id: 'roads-labels',
    type: 'symbol',
    source: 'openfreemap',
    'source-layer': 'transportation_name',
    minzoom: 14.3,
    layout: {
      'symbol-placement': 'line',
      'symbol-spacing': 380,
      'text-padding': 10,
      'text-field': ['coalesce', ['get', 'name:ru'], ['get', 'name']],
      'text-size': 11,
      'text-max-angle': 25,
    },
    paint: {
      'text-color': p.roadLabelColor,
      'text-halo-color': p.textHalo,
      'text-halo-width': 2.2,
    },
  });

  // District labels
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
      'text-halo-color': cHalo(atmosphere, mode),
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

function cHalo(atmosphere: AtmosphereMode, mode: MapStyleMode): string {
  if (mode === 'digital' || atmosphere === 'night') return '#020617';
  if (atmosphere === 'sunset') return '#0f172a';
  return '#ffffff';
}

export function applyLayerVisibility(
  map: maplibregl.Map,
  vis: LayerVisibility,
  hideFallbackBuildings = false
): void {
  const setVis = (id: string, visible: boolean) => {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    }
  };

  setVis('osm-buildings-3d', vis.buildings3D && !hideFallbackBuildings);

  setVis('abakan-districts-fill', vis.districts);
  setVis('abakan-districts-line', vis.districts);
  setVis('abakan-district-labels', vis.districts && vis.labels);

  const roadLayerIds = [
    'roads-paths',
    'roads-service-casing',
    'roads-service-fill',
    'roads-minor-casing',
    'roads-minor-fill',
    'roads-secondary-casing',
    'roads-secondary-fill',
    'roads-secondary-divider',
    'roads-primary-casing',
    'roads-primary-fill',
    'roads-primary-centerline',
    'roads-bridges-casing',
    'roads-rail-bed',
    'roads-rail-ties',
  ];
  for (const rid of roadLayerIds) {
    setVis(rid, vis.streets);
  }
  setVis('roads-labels', vis.streets && vis.labels);

  setVis('abakan-hillshade', vis.riversAndRelief);
  setVis('water-polygons', vis.riversAndRelief);
  setVis('water-outline', vis.riversAndRelief);
  setVis('waterway-lines', vis.riversAndRelief);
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

interface CuratedPoiHint {
  coords: [number, number];
  category: BuildingCategory;
  name: string;
}

const ABAKAN_POI_HINTS: CuratedPoiHint[] = [
  { coords: [91.4445, 53.7204], category: 'hotel', name: 'Гостиница «Абакан»' },
  { coords: [91.437, 53.7255], category: 'hotel', name: 'Гостиница «Хакасия»' },
  { coords: [91.4485, 53.733], category: 'hotel', name: 'Бизнес-отель «Азия»' },
  { coords: [91.4397, 53.7362], category: 'hotel', name: 'Гостиница «Дружба»' },
  { coords: [91.4335, 53.7408], category: 'hotel', name: 'Гостиница «Сибирь»' },
  { coords: [91.446, 53.727], category: 'hotel', name: 'Гостиница «Персона»' },
  { coords: [91.439, 53.7152], category: 'hotel', name: 'Гостиница «Анзас»' },
  { coords: [91.443, 53.7242], category: 'shop', name: 'ЦУМ «Абакан»' },
  { coords: [91.4325, 53.7365], category: 'shop', name: 'ТРЦ «Калина»' },
  { coords: [91.4403, 53.7315], category: 'shop', name: 'ТЦ «Орбита»' },
  { coords: [91.429, 53.7385], category: 'shop', name: 'ТЦ «Европа»' },
  { coords: [91.425, 53.7428], category: 'shop', name: 'ТК «Поляна»' },
  { coords: [91.448, 53.7224], category: 'shop', name: 'ТЦ «Доминион»' },
];

function classifyOsmBuilding(tags: Record<string, string>, floors: number): BuildingCategory {
  const bType = (tags['building'] || '').toLowerCase();
  const tourism = (tags['tourism'] || '').toLowerCase();
  const amenity = (tags['amenity'] || '').toLowerCase();
  const name = (tags['name'] || '').toLowerCase();

  if (
    bType === 'hotel' ||
    ['hotel', 'hostel', 'guest_house', 'motel'].includes(tourism) ||
    name.includes('гостиниц') ||
    name.includes('отель') ||
    name.includes('хостел')
  ) {
    return 'hotel';
  }

  if (
    tags['shop'] ||
    ['retail', 'commercial', 'supermarket', 'kiosk', 'mall'].includes(bType) ||
    ['cafe', 'restaurant', 'bank', 'pharmacy', 'marketplace'].includes(amenity) ||
    name.includes('тц ') ||
    name.includes('трц') ||
    name.includes('магазин') ||
    name.includes('супермаркет') ||
    name.includes('командор') ||
    name.includes('пятерочка') ||
    name.includes('красный яр') ||
    name.includes('светофор')
  ) {
    return 'shop';
  }

  if (
    ['industrial', 'warehouse', 'hangar', 'garage', 'garages', 'service', 'factory'].includes(bType)
  ) {
    return 'industrial';
  }

  if (
    ['school', 'university', 'hospital', 'kindergarten', 'public', 'civic', 'government'].includes(
      bType
    ) ||
    ['school', 'university', 'hospital', 'kindergarten', 'theatre', 'museum'].includes(amenity)
  ) {
    return 'civic';
  }

  if (
    ['house', 'detached', 'semidetached_house', 'bungalow', 'cabin'].includes(bType) ||
    (bType === 'residential' && floors <= 2) ||
    (bType === 'yes' && floors <= 2)
  ) {
    return 'house';
  }

  return 'apartment';
}

export interface ThreeCityFetchResult {
  buildings: OsmBuildingData[];
  geojson: GeoJSON.FeatureCollection;
}

// Instant zero-latency extraction from already-loaded OpenFreeMap vector tiles!
export function extractBuildingsFromMapSource(map: maplibregl.Map): ThreeCityFetchResult {
  const rawBuildings = map.querySourceFeatures('openfreemap', { sourceLayer: 'building' });
  const rawPois = map.querySourceFeatures('openfreemap', { sourceLayer: 'poi' });

  const poiList: Array<{ lng: number; lat: number; category: BuildingCategory; name?: string }> =
    ABAKAN_POI_HINTS.map((h) => ({
      lng: h.coords[0],
      lat: h.coords[1],
      category: h.category,
      name: h.name,
    }));

  for (const poi of rawPois) {
    if (poi.geometry.type !== 'Point') continue;
    const [lng, lat] = poi.geometry.coordinates as [number, number];
    const pClass = String(poi.properties?.class || '').toLowerCase();
    const pSub = String(poi.properties?.subclass || '').toLowerCase();
    const pName = (poi.properties?.['name:ru'] || poi.properties?.name || '') as string;
    const pLower = pName.toLowerCase();

    if (
      pClass === 'lodging' ||
      ['hotel', 'hostel', 'guest_house', 'motel'].includes(pSub) ||
      pLower.includes('гостиниц') ||
      pLower.includes('отель')
    ) {
      poiList.push({ lng, lat, category: 'hotel', name: pName || 'Гостиница' });
    } else if (
      ['shop', 'grocery', 'clothing', 'shopping_mall', 'fast_food', 'cafe', 'restaurant'].includes(
        pClass
      ) ||
      ['supermarket', 'convenience', 'mall', 'department_store', 'cafe', 'restaurant'].includes(pSub)
    ) {
      poiList.push({ lng, lat, category: 'shop', name: pName || 'Магазин' });
    } else if (['school', 'college', 'hospital'].includes(pClass)) {
      poiList.push({ lng, lat, category: 'civic', name: pName || 'Соцобъект' });
    }
  }

  const seenKeys = new Set<string>();
  const buildings: OsmBuildingData[] = [];
  const features: GeoJSON.Feature[] = [];

  for (const f of rawBuildings) {
    const props = f.properties || {};
    if (props['hide_3d'] === true || props['hide_3d'] === 'true') continue;

    let ring: [number, number][] | null = null;
    if (f.geometry.type === 'Polygon' && f.geometry.coordinates[0]) {
      ring = f.geometry.coordinates[0] as [number, number][];
    } else if (f.geometry.type === 'MultiPolygon' && f.geometry.coordinates[0]?.[0]) {
      ring = f.geometry.coordinates[0][0] as [number, number][];
    }
    if (!ring || ring.length < 4) continue;

    let cx = 0;
    let cz = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      cx += ring[i][0];
      cz += ring[i][1];
    }
    cx /= ring.length - 1;
    cz /= ring.length - 1;

    const dedupKey = `${Math.round(cx * 8000)}:${Math.round(cz * 8000)}:${Math.round(Number(props['render_height'] ?? 10))}`;
    if (seenKeys.has(dedupKey)) continue;
    seenKeys.add(dedupKey);

    const h = Math.max(4, Number(props['render_height'] ?? 10));
    const floors = Math.max(1, Math.round(h / 3.1));
    const spatialHash =
      Math.abs(Math.round((cx - 91) * 10000)) * 10000 +
      Math.abs(Math.round((cz - 53) * 10000));
    const id = typeof f.id === 'number' && f.id > 0 ? f.id : spatialHash;

    // Match nearest POI within ~32m
    let category: BuildingCategory =
      floors <= 2 ? 'house' : h >= 26 ? 'apartment' : 'apartment';
    let matchedName: string | undefined;

    for (const p of poiList) {
      if (Math.abs(p.lng - cx) < 0.00042 && Math.abs(p.lat - cz) < 0.00028) {
        category = p.category;
        matchedName = p.name;
        break;
      }
    }

    // Heuristic for wide low commercial malls if no POI tag loaded
    if (category === 'house' && ring.length >= 4) {
      let minLon = Infinity;
      let maxLon = -Infinity;
      let minLat = Infinity;
      let maxLat = -Infinity;
      for (const [lon, lat] of ring) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
      const approxW = (maxLon - minLon) * 65000;
      const approxD = (maxLat - minLat) * 111000;
      if (approxW * approxD > 950) {
        category = h <= 11 ? 'shop' : 'apartment';
      }
    }

    const name =
      matchedName ||
      (category === 'hotel'
        ? 'Гостиница / Отель'
        : category === 'shop'
          ? 'Магазин / ТЦ'
          : category === 'house'
            ? 'Жилой дом'
            : category === 'civic'
              ? 'Социальный объект'
              : 'Многоквартирный дом');

    buildings.push({
      id,
      coords: ring,
      height: Math.round(h * 10) / 10,
      floors,
      category,
      name,
    });

    features.push({
      type: 'Feature',
      id,
      properties: {
        id: `vec-${id}`,
        name,
        district:
          category === 'hotel'
            ? 'Гостиница / Отель'
            : category === 'shop'
              ? 'Магазин и торговля'
              : category === 'house'
                ? 'Частный дом'
                : category === 'civic'
                  ? 'Социальный объект'
                  : 'Жилой дом',
        height: Math.round(h * 10) / 10,
        floors,
        category,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [ring],
      },
    });
  }

  return {
    buildings,
    geojson: {
      type: 'FeatureCollection',
      features,
    },
  };
}

export async function fetchThreeCityBuildings(
  centerLng: number,
  centerLat: number,
  radiusLat = 0.01,
  radiusLon = 0.016
): Promise<ThreeCityFetchResult> {
  const s = Math.max(53.67, centerLat - radiusLat);
  const w = Math.max(91.34, centerLng - radiusLon);
  const n = Math.min(53.78, centerLat + radiusLat);
  const e = Math.min(91.54, centerLng + radiusLon);

  const bbox = `${s.toFixed(5)},${w.toFixed(5)},${n.toFixed(5)},${e.toFixed(5)}`;
  const query = `[out:json][timeout:12];(way["building"](${bbox}););out body;>;out skel qt;`;

  const endpoints = [
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ];

  let resp: Response | null = null;
  for (const url of endpoints) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(7500),
      });
      if (r.ok) {
        resp = r;
        break;
      }
    } catch {
      // try next mirror
    }
  }

  if (!resp) {
    throw new Error('Overpass mirrors unavailable');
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

  const buildings: OsmBuildingData[] = [];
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
    const bType = (tags['building'] || '').toLowerCase();

    const defaultFloors =
      bType === 'apartments'
        ? 5
        : ['retail', 'commercial', 'supermarket'].includes(bType) || tags['shop']
          ? 2
          : ['house', 'detached', 'garage', 'garages'].includes(bType)
            ? 1
            : 3;

    const floors =
      levelsRaw > 0
        ? levelsRaw
        : heightRaw > 0
          ? Math.max(1, Math.round(heightRaw / 3.1))
          : defaultFloors;
    const height = heightRaw > 0 ? heightRaw : floors * 3.2;

    const category = classifyOsmBuilding(tags, floors);
    const street = tags['addr:street'] || '';
    const house = tags['addr:housenumber'] || '';
    const addr = street && house ? `${street}, ${house}` : street || undefined;
    const shopLabel = tags['shop'] ? `Магазин (${tags['shop']})` : undefined;
    const name =
      tags['name'] ||
      (category === 'hotel'
        ? addr
          ? `Гостиница · ${addr}`
          : 'Гостиница / Отель'
        : category === 'shop' && addr
          ? `Магазин · ${addr}`
          : addr
            ? `${addr}`
            : category === 'shop'
              ? 'Торговое здание / Магазин'
              : category === 'house'
                ? 'Жилой дом'
                : 'Многоквартирный дом');

    buildings.push({
      id: el.id,
      coords,
      height: Math.round(height * 10) / 10,
      floors,
      category,
      name,
      address: addr,
      shopType: shopLabel,
    });

    features.push({
      type: 'Feature',
      id: el.id,
      properties: {
        id: `osm-${el.id}`,
        name,
        address: addr,
        district:
          category === 'hotel'
            ? 'Гостиница / Отель'
            : category === 'shop'
              ? shopLabel || 'Торговля и магазины'
              : category === 'house'
                ? 'Малоэтажная застройка'
                : category === 'civic'
                  ? 'Социальный объект'
                  : category === 'industrial'
                    ? 'Промзона / склад'
                    : 'Многоквартирный дом',
        height: Math.round(height * 10) / 10,
        floors,
        category,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [coords],
      },
    });
  }

  return {
    buildings,
    geojson: {
      type: 'FeatureCollection',
      features,
    },
  };
}

export async function fetchLiveOsmBuildings(
  bounds: maplibregl.LngLatBounds
): Promise<GeoJSON.FeatureCollection> {
  const c = bounds.getCenter();
  const res = await fetchThreeCityBuildings(c.lng, c.lat, 0.013, 0.02);
  return res.geojson;
}

export async function fetchOsmMicroProps(
  centerLng: number,
  centerLat: number,
  radiusLat = 0.012,
  radiusLon = 0.018
): Promise<StreetPropItem[]> {
  const s = Math.max(53.67, centerLat - radiusLat);
  const w = Math.max(91.34, centerLng - radiusLon);
  const n = Math.min(53.78, centerLat + radiusLat);
  const e = Math.min(91.54, centerLng + radiusLon);
  const bbox = `${s.toFixed(5)},${w.toFixed(5)},${n.toFixed(5)},${e.toFixed(5)}`;

  const query = `[out:json][timeout:10];(node["natural"="tree"](${bbox});node["amenity"="bench"](${bbox});node["amenity"="waste_basket"](${bbox});node["natural"="scrub"](${bbox});way["barrier"="hedge"](${bbox});way["natural"="tree_row"](${bbox}););out body;>;out skel qt;`;

  const endpoints = [
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ];

  let resp: Response | null = null;
  for (const url of endpoints) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(6500),
      });
      if (r.ok) {
        resp = r;
        break;
      }
    } catch {
      // fallback to next mirror
    }
  }
  if (!resp) return [];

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

  const nodeCoords = new Map<number, [number, number]>();
  for (const el of data.elements) {
    if (el.type === 'node' && el.lon !== undefined && el.lat !== undefined) {
      nodeCoords.set(el.id, [el.lon, el.lat]);
    }
  }

  const out: StreetPropItem[] = [];
  for (const el of data.elements) {
    const tags = el.tags ?? {};
    if (el.type === 'node' && el.lon !== undefined && el.lat !== undefined) {
      const nat = tags['natural'] || '';
      const amen = tags['amenity'] || '';
      if (nat === 'tree') {
        const leaf = (tags['leaf_type'] || '').toLowerCase();
        out.push({
          id: `osm-t-${el.id}`,
          kind: leaf === 'needleleaved' ? 'pine' : 'birch',
          lng: el.lon,
          lat: el.lat,
          yawRad: (el.id % 360) * (Math.PI / 180),
          scale: 0.95 + (el.id % 4) * 0.12,
        });
      } else if (nat === 'scrub') {
        out.push({
          id: `osm-s-${el.id}`,
          kind: 'bush',
          lng: el.lon,
          lat: el.lat,
          yawRad: (el.id % 360) * (Math.PI / 180),
          scale: 1.0,
        });
      } else if (amen === 'bench') {
        out.push({
          id: `osm-b-${el.id}`,
          kind: 'bench',
          lng: el.lon,
          lat: el.lat,
          yawRad: ((Number(tags['direction']) || 0) * Math.PI) / 180,
          scale: 1.0,
        });
      } else if (amen === 'waste_basket') {
        out.push({
          id: `osm-w-${el.id}`,
          kind: 'trash',
          lng: el.lon,
          lat: el.lat,
          yawRad: 0,
          scale: 1.0,
        });
      }
    } else if (el.type === 'way' && el.nodes && el.nodes.length >= 2) {
      const isHedge = tags['barrier'] === 'hedge';
      for (let i = 0; i < el.nodes.length; i++) {
        const pt = nodeCoords.get(el.nodes[i]);
        if (!pt) continue;
        out.push({
          id: `osm-way-${el.id}-${i}`,
          kind: isHedge ? 'bush' : i % 2 === 0 ? 'pine' : 'birch',
          lng: pt[0],
          lat: pt[1],
          yawRad: (i * 45 * Math.PI) / 180,
          scale: isHedge ? 0.95 : 1.0,
        });
      }
    }
  }

  return out;
}
