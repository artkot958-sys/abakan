import type maplibregl from 'maplibre-gl';
import { ABAKAN_DISTRICTS, ABAKAN_LANDMARKS } from '../data/abakanGeo';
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

function getAccentColors(atmosphere: AtmosphereMode, mode: MapStyleMode) {
  if (mode === 'digital') {
    return {
      bg: '#070e1c',
      parkOutline: '#10b981',
      waterOutline: '#0ea5e9',
      roadCasing: '#020617',
      roadCenterline: '#38bdf8',
      bridgeCasing: '#38bdf8',
      textColor: '#e0f2fe',
      textHalo: '#020617',
      roadLabelColor: '#7dd3fc',
    };
  }
  if (atmosphere === 'day') {
    return {
      bg: '#e3e8ef',
      parkOutline: '#6ec287',
      waterOutline: '#3b9be3',
      roadCasing: '#aeb9c9',
      roadCenterline: '#fbbf24',
      bridgeCasing: '#475569',
      textColor: '#0f172a',
      textHalo: '#ffffff',
      roadLabelColor: '#1e293b',
    };
  }
  if (atmosphere === 'sunset') {
    return {
      bg: '#202436',
      parkOutline: '#2dd4bf',
      waterOutline: '#38bdf8',
      roadCasing: '#0f172a',
      roadCenterline: '#fb923c',
      bridgeCasing: '#f97316',
      textColor: '#fef3c7',
      textHalo: '#0f172a',
      roadLabelColor: '#fed7aa',
    };
  }
  return {
    bg: '#0c1322',
    parkOutline: '#10b981',
    waterOutline: '#0ea5e9',
    roadCasing: '#020617',
    roadCenterline: '#38bdf8',
    bridgeCasing: '#38bdf8',
    textColor: '#f1f5f9',
    textHalo: '#020617',
    roadLabelColor: '#bae6fd',
  };
}

export function buildBaseStyle(
  mode: MapStyleMode,
  atmosphere: AtmosphereMode
): maplibregl.StyleSpecification {
  const c = getAccentColors(atmosphere, mode);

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
  }

  const layers: maplibregl.LayerSpecification[] = [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': c.bg,
        'background-pattern': 'tex-ground',
      },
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
  } else {
    // Textured vector landuse, courtyards, industrial zones, and parks
    layers.push(
      {
        id: 'landuse-residential',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood']]],
        paint: { 'fill-pattern': 'tex-residential' },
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
        paint: { 'fill-pattern': 'tex-industrial' },
      },
      {
        id: 'landcover-wood-park',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass', 'park']]],
        paint: {
          'fill-pattern': 'tex-park',
          'fill-opacity': 0.72,
        },
      },
      {
        id: 'park-areas',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'park',
        paint: {
          'fill-pattern': 'tex-park',
          'fill-opacity': 0.92,
        },
      },
      {
        id: 'park-outline',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'park',
        paint: {
          'line-color': c.parkOutline,
          'line-width': 1.2,
          'line-opacity': 0.7,
        },
      }
    );
  }

  // 3D Terrain Hillshade
  layers.push({
    id: 'abakan-hillshade',
    type: 'hillshade',
    source: 'terrain-dem',
    paint: {
      'hillshade-exaggeration': mode === 'satellite' ? 0.4 : 0.28,
      'hillshade-shadow-color': '#0f172a',
      'hillshade-highlight-color': atmosphere === 'sunset' ? '#fdba74' : '#ffffff',
      'hillshade-accent-color': '#64748b',
    },
  });

  // Textured Water (Abakan & Yenisei rivers, canals, lakes)
  if (mode !== 'satellite') {
    layers.push(
      {
        id: 'water-polygons',
        type: 'fill',
        source: 'openfreemap',
        'source-layer': 'water',
        paint: {
          'fill-pattern': 'tex-water',
          'fill-opacity': 0.96,
        },
      },
      {
        id: 'water-outline',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'water',
        paint: {
          'line-color': c.waterOutline,
          'line-width': 1.6,
          'line-opacity': 0.75,
        },
      },
      {
        id: 'waterway-lines',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'waterway',
        paint: {
          'line-pattern': 'tex-water',
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 15, 6],
        },
      }
    );
  }

  // Textured Airport Apron, Taxiways & Runway
  layers.push(
    {
      id: 'aeroway-apron',
      type: 'fill',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'apron'],
      paint: { 'fill-pattern': 'tex-industrial', 'fill-opacity': 0.95 },
    },
    {
      id: 'aeroway-taxiway',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'taxiway'],
      paint: {
        'line-pattern': 'tex-asphalt',
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 3, 16, 12],
      },
    },
    {
      id: 'aeroway-runway',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'aeroway',
      filter: ['==', ['get', 'class'], 'runway'],
      paint: {
        'line-pattern': 'tex-asphalt-primary',
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 5, 15, 24],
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

  // =========================================================================
  // TEXTURED MULTI-LAYER ROAD NETWORK
  // =========================================================================
  layers.push(
    // Footpaths & Park Walkways (cobblestone/paving texture)
    {
      id: 'roads-paths',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: ['in', ['get', 'class'], ['literal', ['path', 'track']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-pattern': 'tex-cobble',
        'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 1.4, 17, 4],
        'line-opacity': 0.9,
      },
    },
    // Service / Courtyard Driveways (asphalt texture)
    {
      id: 'roads-service-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: ['==', ['get', 'class'], 'service'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': c.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 2, 17, 6.5],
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
        'line-pattern': 'tex-asphalt',
        'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 1.2, 17, 4.5],
      },
    },
    // Residential Streets (minor)
    {
      id: 'roads-minor-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      minzoom: 12.2,
      filter: ['==', ['get', 'class'], 'minor'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': c.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2.6, 16, 11, 18, 19],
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
        'line-pattern': 'tex-asphalt',
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.6, 16, 8.2, 18, 15],
      },
    },
    // Secondary & Tertiary Streets
    {
      id: 'roads-secondary-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['tertiary', 'secondary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': c.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.8, 14, 8, 17, 18],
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
        'line-pattern': 'tex-asphalt',
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.8, 14, 5.8, 17, 14.5],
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
        'line-color': c.roadCenterline,
        'line-width': 1,
        'line-dasharray': [4, 4],
        'line-opacity': 0.6,
      },
    },
    // Primary Avenues & Highways
    {
      id: 'roads-primary-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['primary', 'trunk', 'motorway']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': c.roadCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 14, 11, 17, 23],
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
        'line-pattern': 'tex-asphalt-primary',
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.6, 14, 8.2, 17, 19],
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
        'line-color': c.roadCenterline,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12.5, 0.9, 16, 1.8],
        'line-opacity': 0.9,
      },
    },
    // Bridges Parapets
    {
      id: 'roads-bridges-casing',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['all', ['==', ['get', 'brunnel'], 'bridge'], ['!=', ['get', 'class'], 'rail']],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': c.bridgeCasing,
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 4, 16, 14],
        'line-gap-width': 2,
      },
    },
    // Railway with sleeper + steel rail texture
    {
      id: 'roads-rail-textured',
      type: 'line',
      source: 'openfreemap',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'class'], 'rail'],
      paint: {
        'line-pattern': 'tex-rail',
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3, 16, 9],
      },
    }
  );

  // Optional district boundaries (hidden by default)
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

  // REAL OpenStreetMap 3D buildings with ARCHITECTURAL FACADE TEXTURES!
  layers.push({
    id: 'osm-buildings-3d',
    type: 'fill-extrusion',
    source: 'openfreemap',
    'source-layer': 'building',
    minzoom: 12,
    filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-pattern': [
        'step',
        ['coalesce', ['get', 'render_height'], 10],
        'tex-building-low',
        13,
        'tex-building-mid',
        28,
        'tex-building-high',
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
      'fill-extrusion-opacity': 0.96,
    },
  });

  // Optional Overpass live-loaded textured buildings
  layers.push({
    id: 'abakan-buildings-3d',
    type: 'fill-extrusion',
    source: 'abakan-buildings-custom',
    paint: {
      'fill-extrusion-pattern': [
        'step',
        ['get', 'height'],
        'tex-building-low',
        13,
        'tex-building-mid',
        28,
        'tex-building-high',
      ],
      'fill-extrusion-height': ['get', 'height'],
      'fill-extrusion-base': ['coalesce', ['get', 'base'], 0],
      'fill-extrusion-vertical-gradient': true,
      'fill-extrusion-opacity': 0.96,
    },
  });

  // Street labels
  layers.push({
    id: 'roads-labels',
    type: 'symbol',
    source: 'openfreemap',
    'source-layer': 'transportation_name',
    minzoom: 13.3,
    layout: {
      'symbol-placement': 'line',
      'text-field': ['coalesce', ['get', 'name:ru'], ['get', 'name']],
      'text-size': ['interpolate', ['linear'], ['zoom'], 13.5, 10, 17, 13],
      'text-max-angle': 30,
    },
    paint: {
      'text-color': c.roadLabelColor,
      'text-halo-color': c.textHalo,
      'text-halo-width': 2,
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
      'text-halo-color': c.textHalo,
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
        'text-color': c.textColor,
        'text-halo-color': c.textHalo,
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
    'roads-rail-textured',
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
