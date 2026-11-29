import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import {
  ABAKAN_CENTER,
  ABAKAN_DISTRICTS,
  ABAKAN_LANDMARKS,
} from '../data/abakanGeo';
import {
  applyLayerVisibility,
  buildBaseStyle,
  EMPTY_GEOJSON,
  extractBuildingsFromMapSource,
  fetchOsmMicroProps,
  fetchThreeCityBuildings,
} from '../map/abakanStyle';
import type { OsmBuildingData } from '../map/threeCityBuilder';
import type { StreetPropItem } from '../map/threePropsBuilder';
import { AbakanThreeLayer } from '../map/threeLayer';
import type {
  AtmosphereMode,
  LayerVisibility,
  MapStyleMode,
  SelectedFeatureInfo,
} from '../types/abakan';

interface AbakanMapProps {
  mapStyleMode: MapStyleMode;
  atmosphere: AtmosphereMode;
  layerVisibility: LayerVisibility;
  isOrbiting: boolean;
  firstPersonMode: boolean;
  firstPersonFast: boolean;
  holdWalkAction: 'forward' | 'backward' | 'left' | 'right' | 'turnLeft' | 'turnRight' | null;
  onExitFirstPerson: () => void;
  customOsmGeoJSON: GeoJSON.FeatureCollection | null;
  onSelectFeature: (info: SelectedFeatureInfo | null) => void;
  onCameraChange: (state: {
    lng: number;
    lat: number;
    zoom: number;
    pitch: number;
    bearing: number;
  }) => void;
  onThreeBuildingsLoaded?: (count: number) => void;
  mapRefOut: React.MutableRefObject<maplibregl.Map | null>;
}

export const AbakanMap: React.FC<AbakanMapProps> = ({
  mapStyleMode,
  atmosphere,
  layerVisibility,
  isOrbiting,
  firstPersonMode,
  firstPersonFast,
  holdWalkAction,
  onExitFirstPerson,
  customOsmGeoJSON,
  onSelectFeature,
  onCameraChange,
  onThreeBuildingsLoaded,
  mapRefOut,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const threeLayerRef = useRef<AbakanThreeLayer | null>(null);
  const orbitFrameRef = useRef<number | null>(null);

  const buildingsCacheRef = useRef<Map<number, OsmBuildingData>>(new Map());
  const geoFeaturesCacheRef = useRef<Map<number, GeoJSON.Feature>>(new Map());
  const osmPropsCacheRef = useRef<Map<string, StreetPropItem>>(new Map());
  const fetchedCentersRef = useRef<Array<[number, number]>>([]);
  const isFetchingRef = useRef(false);
  const terrainRebuiltRef = useRef(false);
  const osmEnrichedRef = useRef(false);

  const firstPersonRef = useRef(firstPersonMode);
  firstPersonRef.current = firstPersonMode;

  const firstPersonFastRef = useRef(firstPersonFast);
  firstPersonFastRef.current = firstPersonFast;

  const holdWalkRef = useRef(holdWalkAction);
  holdWalkRef.current = holdWalkAction;

  const onExitFPRef = useRef(onExitFirstPerson);
  onExitFPRef.current = onExitFirstPerson;

  const onSelectRef = useRef(onSelectFeature);
  onSelectRef.current = onSelectFeature;

  const onCamRef = useRef(onCameraChange);
  onCamRef.current = onCameraChange;

  const onThreeLoadedRef = useRef(onThreeBuildingsLoaded);
  onThreeLoadedRef.current = onThreeBuildingsLoaded;

  const visibilityRef = useRef(layerVisibility);
  visibilityRef.current = layerVisibility;

  const atmosphereRef = useRef(atmosphere);
  atmosphereRef.current = atmosphere;

  const customOsmRef = useRef(customOsmGeoJSON);
  customOsmRef.current = customOsmGeoJSON;

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildBaseStyle(mapStyleMode, atmosphere),
      center: ABAKAN_CENTER,
      zoom: 15.2,
      pitch: 60,
      bearing: -20,
      maxPitch: 85,
      minZoom: 11.2,
      maxZoom: 20.5,
      canvasContextAttributes: { antialias: true },
    });

    mapRef.current = map;
    mapRefOut.current = map;

    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    const threeLayer = new AbakanThreeLayer();
    threeLayerRef.current = threeLayer;

    const shouldHideFallback = () =>
      buildingsCacheRef.current.size > 0 &&
      visibilityRef.current.buildings3D &&
      map.getZoom() >= 13.8;

    const syncBuiltBuildings = () => {
      const list = Array.from(buildingsCacheRef.current.values());
      threeLayer.setCityBuildings(list);
      threeLayer.rebuildTrees();
      const src = map.getSource('abakan-buildings-custom') as maplibregl.GeoJSONSource | undefined;
      if (src) {
        src.setData(
          customOsmRef.current ?? {
            type: 'FeatureCollection',
            features: Array.from(geoFeaturesCacheRef.current.values()),
          }
        );
      }
      applyLayerVisibility(map, visibilityRef.current, shouldHideFallback());
      onThreeLoadedRef.current?.(list.length);
    };

    const extractInstantVectorBuildings = (forceSync = false) => {
      if (!map.isStyleLoaded() || map.getZoom() < 13.5) return;
      const res = extractBuildingsFromMapSource(map);
      if (res.buildings.length === 0) return;
      const hadZero = buildingsCacheRef.current.size === 0;
      let added = 0;
      for (const b of res.buildings) {
        if (!buildingsCacheRef.current.has(b.id)) {
          buildingsCacheRef.current.set(b.id, b);
          added++;
        }
      }
      for (const f of res.geojson.features) {
        if (typeof f.id === 'number' && !geoFeaturesCacheRef.current.has(f.id)) {
          geoFeaturesCacheRef.current.set(f.id, f);
        }
      }
      if (forceSync || hadZero || added >= 25) {
        syncBuiltBuildings();
      }
    };

    const loadSectorBuildings = async (lng: number, lat: number) => {
      extractInstantVectorBuildings();
      if (isFetchingRef.current) return;
      const alreadyNear = fetchedCentersRef.current.some(
        ([fLng, fLat]) => Math.hypot(fLng - lng, fLat - lat) < 0.0065
      );
      if (alreadyNear) return;

      isFetchingRef.current = true;
      try {
        const [result, microProps] = await Promise.all([
          fetchThreeCityBuildings(lng, lat, 0.011, 0.017),
          fetchOsmMicroProps(lng, lat, 0.011, 0.017).catch(() => [] as StreetPropItem[]),
        ]);
        fetchedCentersRef.current.push([lng, lat]);
        if (microProps.length > 0) {
          for (const mp of microProps) {
            osmPropsCacheRef.current.set(mp.id, mp);
          }
          threeLayer.setStreetProps(Array.from(osmPropsCacheRef.current.values()));
        } else {
          threeLayer.rebuildTrees();
        }
        if (result.buildings.length >= 40) {
          if (!osmEnrichedRef.current) {
            osmEnrichedRef.current = true;
            buildingsCacheRef.current.clear();
            geoFeaturesCacheRef.current.clear();
          }
          for (const b of result.buildings) {
            buildingsCacheRef.current.set(b.id, b);
          }
          for (const f of result.geojson.features) {
            if (typeof f.id === 'number') {
              geoFeaturesCacheRef.current.set(f.id, f);
            }
          }
          syncBuiltBuildings();
        }
      } catch {
        extractInstantVectorBuildings(buildingsCacheRef.current.size === 0);
      } finally {
        isFetchingRef.current = false;
      }
    };

    const attachThreeAndLayers = () => {
      if (!map.getLayer(threeLayer.id)) {
        map.addLayer(threeLayer);
      }
      threeLayer.setAtmosphere(atmosphereRef.current);
      threeLayer.setVisibility(
        visibilityRef.current.customModels3D,
        visibilityRef.current.trafficPulses,
        visibilityRef.current.buildings3D
      );
      applyLayerVisibility(map, visibilityRef.current, shouldHideFallback());

      if (buildingsCacheRef.current.size > 0) {
        syncBuiltBuildings();
      } else {
        const src = map.getSource('abakan-buildings-custom') as maplibregl.GeoJSONSource | undefined;
        src?.setData(customOsmRef.current ?? EMPTY_GEOJSON);
      }
    };

    map.on('style.load', attachThreeAndLayers);

    map.on('load', () => {
      emitCamera();
      extractInstantVectorBuildings(true);
      void loadSectorBuildings(ABAKAN_CENTER[0], ABAKAN_CENTER[1]);
    });

    map.on('idle', () => {
      if (buildingsCacheRef.current.size < 5000) {
        extractInstantVectorBuildings(buildingsCacheRef.current.size < 50);
      }
    });

    map.on('moveend', () => {
      const c = map.getCenter();
      if (map.getZoom() >= 13.5) {
        if (buildingsCacheRef.current.size < 5000) {
          extractInstantVectorBuildings();
        }
        void loadSectorBuildings(c.lng, c.lat);
      }
      if (map.isStyleLoaded()) {
        applyLayerVisibility(map, visibilityRef.current, shouldHideFallback());
      }
    });

    map.on('sourcedata', (e) => {
      if (e.sourceId === 'openfreemap' && e.isSourceLoaded && buildingsCacheRef.current.size < 50) {
        extractInstantVectorBuildings(true);
      }
      if (
        !terrainRebuiltRef.current &&
        e.sourceId === 'terrain-dem' &&
        e.isSourceLoaded &&
        map.getTerrain()
      ) {
        terrainRebuiltRef.current = true;
        window.setTimeout(() => {
          threeLayer.rebuildTrees();
          if (buildingsCacheRef.current.size > 0) {
            threeLayer.rebuildCityBuildings();
          }
        }, 350);
      }
    });

    map.on('error', (e) => {
      if (e?.error?.message?.includes('Failed to fetch')) {
        return;
      }
    });

    const emitCamera = () => {
      const c = map.getCenter();
      onCamRef.current({
        lng: c.lng,
        lat: c.lat,
        zoom: map.getZoom(),
        pitch: map.getPitch(),
        bearing: map.getBearing(),
      });
    };

    map.on('move', emitCamera);

    map.on('click', (e) => {
      const lmHits = map.queryRenderedFeatures(e.point, {
        layers: ['abakan-landmarks-circle', 'abakan-landmarks-label'].filter((l) =>
          Boolean(map.getLayer(l))
        ),
      });
      if (lmHits.length > 0) {
        const lmId = lmHits[0].properties?.id;
        const lm = ABAKAN_LANDMARKS.find((item) => item.id === lmId);
        if (lm) {
          onSelectRef.current({
            title: lm.name,
            subtitle: lm.shortName,
            category: lm.category,
            coordinates: lm.coordinates,
            address: lm.address,
            heightMeters: lm.heightMeters,
            floors: lm.floors,
            yearBuilt: lm.yearBuilt,
            description: lm.description,
            highlights: lm.highlights,
            landmarkId: lm.id,
          });
          return;
        }
      }

      const bldLayers = ['abakan-buildings-pick', 'osm-buildings-3d'].filter((l) =>
        Boolean(map.getLayer(l))
      );
      const bldHits = map.queryRenderedFeatures(e.point, { layers: bldLayers });
      if (bldHits.length > 0) {
        const props = bldHits[0].properties || {};
        const height = Number(props.height ?? props.render_height ?? 10);
        const floors = Number(props.floors ?? Math.max(1, Math.round(height / 3.1)));
        const name =
          (props.name as string) ||
          (props['addr:street']
            ? `${props['addr:street']}, ${props['addr:housenumber'] || ''}`
            : 'Здание Абакана');

        onSelectRef.current({
          title: name,
          subtitle: (props.district as string) || '3D-здание Абакана',
          category: 'building',
          coordinates: [Number(e.lngLat.lng.toFixed(5)), Number(e.lngLat.lat.toFixed(5))],
          address: (props.address as string) || undefined,
          heightMeters: Math.round(height * 10) / 10,
          floors,
          description:
            'Трёхмерная архитектурная модель здания г. Абакана с индивидуальной геометрией стен, крыши и витрин по данным OpenStreetMap.',
        });
        return;
      }

      if (
        map.getLayer('abakan-districts-fill') &&
        map.getLayoutProperty('abakan-districts-fill', 'visibility') === 'visible'
      ) {
        const distHits = map.queryRenderedFeatures(e.point, {
          layers: ['abakan-districts-fill'],
        });
        if (distHits.length > 0) {
          const distId = distHits[0].properties?.id;
          const dist = ABAKAN_DISTRICTS.find((d) => d.id === distId);
          if (dist) {
            onSelectRef.current({
              title: dist.name,
              subtitle: dist.type,
              category: 'district',
              coordinates: dist.center,
              description: dist.description,
              highlights: [`Население: ${dist.populationEst}`, `Этажность: ${dist.avgFloors}`],
              isDistrict: true,
            });
          }
        }
      }
    });

    map.on('mousemove', (e) => {
      const interactiveLayers = [
        'abakan-landmarks-circle',
        'abakan-landmarks-label',
        'abakan-buildings-pick',
        'osm-buildings-3d',
      ].filter((l) => Boolean(map.getLayer(l)));

      if (interactiveLayers.length === 0) return;
      const features = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
      map.getCanvas().style.cursor = features.length > 0 ? 'pointer' : '';
    });

    return () => {
      if (orbitFrameRef.current) cancelAnimationFrame(orbitFrameRef.current);
      map.remove();
      mapRef.current = null;
      mapRefOut.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.setStyle(buildBaseStyle(mapStyleMode, atmosphere));
    threeLayerRef.current?.setAtmosphere(atmosphere);
  }, [mapStyleMode, atmosphere]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const hideFallback =
      buildingsCacheRef.current.size > 0 &&
      layerVisibility.buildings3D &&
      map.getZoom() >= 13.8;

    if (map.isStyleLoaded()) {
      applyLayerVisibility(map, layerVisibility, hideFallback);
    }
    threeLayerRef.current?.setVisibility(
      layerVisibility.customModels3D,
      layerVisibility.trafficPulses,
      layerVisibility.buildings3D
    );
  }, [layerVisibility]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !customOsmGeoJSON) return;
    const src = map.getSource('abakan-buildings-custom') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(customOsmGeoJSON);
    }
  }, [customOsmGeoJSON]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!isOrbiting) {
      if (orbitFrameRef.current) {
        cancelAnimationFrame(orbitFrameRef.current);
        orbitFrameRef.current = null;
      }
      return;
    }

    let lastTime = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      map.setBearing(map.getBearing() + dt * 7);
      orbitFrameRef.current = requestAnimationFrame(step);
    };
    orbitFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (orbitFrameRef.current) {
        cancelAnimationFrame(orbitFrameRef.current);
        orbitFrameRef.current = null;
      }
    };
  }, [isOrbiting]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!firstPersonMode) {
      map.dragPan.enable();
      return;
    }

    // Enter street-level 1st-person view
    map.dragPan.disable();
    const curZoom = map.getZoom();
    const curPitch = map.getPitch();
    if (curPitch < 78 || curZoom < 19.2) {
      map.flyTo({
        zoom: Math.max(curZoom, 19.6),
        pitch: 84,
        duration: 950,
        essential: true,
      });
    }

    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        onExitFPRef.current();
        return;
      }
      if (
        ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(
          e.code
        )
      ) {
        keys.add(e.code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    // Left-drag mouse-look 360° in First-Person mode
    const canvas = map.getCanvas();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      dragging = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
    };
    const onPointerMove = (ev: PointerEvent) => {
      if (!dragging) return;
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      map.setBearing(map.getBearing() - dx * 0.25);
      map.setPitch(Math.max(45, Math.min(85, map.getPitch() - dy * 0.2)));
    };
    const onPointerUp = () => {
      dragging = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;

      const hold = holdWalkRef.current;
      const isBoost =
        firstPersonFastRef.current || keys.has('ShiftLeft') || keys.has('ShiftRight');
      const speedMeters = isBoost ? 55 : 22;

      let fwd = 0;
      let strafe = 0;
      let turn = 0;

      if (keys.has('KeyW') || keys.has('ArrowUp') || hold === 'forward') fwd += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown') || hold === 'backward') fwd -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight') || hold === 'right') strafe += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft') || hold === 'left') strafe -= 1;
      if (keys.has('KeyE') || hold === 'turnRight') turn += 1;
      if (keys.has('KeyQ') || hold === 'turnLeft') turn -= 1;

      if (turn !== 0) {
        map.setBearing(map.getBearing() + turn * 72 * dt);
      }

      if (fwd !== 0 || strafe !== 0) {
        const len = Math.hypot(fwd, strafe) || 1;
        const nFwd = fwd / len;
        const nStrafe = strafe / len;
        const bearingRad = (map.getBearing() * Math.PI) / 180;
        const dNorthMeters =
          (nFwd * Math.cos(bearingRad) - nStrafe * Math.sin(bearingRad)) * speedMeters * dt;
        const dEastMeters =
          (nFwd * Math.sin(bearingRad) + nStrafe * Math.cos(bearingRad)) * speedMeters * dt;

        const c = map.getCenter();
        const cosLat = Math.cos((c.lat * Math.PI) / 180);
        const newLat = c.lat + dNorthMeters / 111320;
        const newLng = c.lng + dEastMeters / (111320 * cosLat);
        map.setCenter([newLng, newLat]);
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      map.dragPan.enable();
    };
  }, [firstPersonMode]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};
