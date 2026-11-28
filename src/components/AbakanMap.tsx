import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import {
  ABAKAN_BUILDINGS_GEOJSON,
  ABAKAN_CENTER,
  ABAKAN_DISTRICTS,
  ABAKAN_LANDMARKS,
} from '../data/abakanGeo';
import { applyLayerVisibility, buildBaseStyle } from '../map/abakanStyle';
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
  customOsmGeoJSON: GeoJSON.FeatureCollection | null;
  onSelectFeature: (info: SelectedFeatureInfo | null) => void;
  onCameraChange: (state: {
    lng: number;
    lat: number;
    zoom: number;
    pitch: number;
    bearing: number;
  }) => void;
  mapRefOut: React.MutableRefObject<maplibregl.Map | null>;
}

export const AbakanMap: React.FC<AbakanMapProps> = ({
  mapStyleMode,
  atmosphere,
  layerVisibility,
  isOrbiting,
  customOsmGeoJSON,
  onSelectFeature,
  onCameraChange,
  mapRefOut,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const threeLayerRef = useRef<AbakanThreeLayer | null>(null);
  const orbitFrameRef = useRef<number | null>(null);

  const onSelectRef = useRef(onSelectFeature);
  onSelectRef.current = onSelectFeature;

  const onCamRef = useRef(onCameraChange);
  onCamRef.current = onCameraChange;

  const visibilityRef = useRef(layerVisibility);
  visibilityRef.current = layerVisibility;

  const atmosphereRef = useRef(atmosphere);
  atmosphereRef.current = atmosphere;

  const customOsmRef = useRef(customOsmGeoJSON);
  customOsmRef.current = customOsmGeoJSON;

  // Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildBaseStyle(mapStyleMode, atmosphere),
      center: ABAKAN_CENTER,
      zoom: 13.6,
      pitch: 58,
      bearing: -22,
      maxPitch: 78,
      minZoom: 11.2,
      maxZoom: 18.5,
      canvasContextAttributes: { antialias: true },
    });

    mapRef.current = map;
    mapRefOut.current = map;

    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    const threeLayer = new AbakanThreeLayer();
    threeLayerRef.current = threeLayer;

    const attachThreeAndLayers = () => {
      if (!map.getLayer(threeLayer.id)) {
        map.addLayer(threeLayer);
      }
      threeLayer.setAtmosphere(atmosphereRef.current);
      threeLayer.setVisibility(
        visibilityRef.current.customModels3D,
        visibilityRef.current.trafficPulses
      );
      applyLayerVisibility(map, visibilityRef.current);

      if (customOsmRef.current) {
        const src = map.getSource('abakan-buildings') as maplibregl.GeoJSONSource | undefined;
        src?.setData(customOsmRef.current);
      }
    };

    map.on('style.load', attachThreeAndLayers);

    // Suppress non-fatal external tile failures (e.g. if user is offline)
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
    map.on('load', emitCamera);

    // Interactive click handler
    map.on('click', (e) => {
      // 1. Check landmark click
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

      // 2. Check 3D buildings click
      const bldLayers = ['abakan-buildings-3d', 'osm-buildings-3d'].filter((l) =>
        Boolean(map.getLayer(l))
      );
      const bldHits = map.queryRenderedFeatures(e.point, { layers: bldLayers });
      if (bldHits.length > 0) {
        const props = bldHits[0].properties || {};
        const height = Number(props.height ?? props.render_height ?? 14);
        const floors = Number(props.floors ?? Math.max(1, Math.round(height / 3.1)));
        const name =
          (props.name as string) ||
          (props['addr:street']
            ? `${props['addr:street']}, ${props['addr:housenumber'] || ''}`
            : 'Здание Абакана');

        onSelectRef.current({
          title: name,
          subtitle: (props.district as string) || 'Городская застройка Абакана',
          category: 'building',
          coordinates: [Number(e.lngLat.lng.toFixed(5)), Number(e.lngLat.lat.toFixed(5))],
          address: (props.address as string) || undefined,
          heightMeters: Math.round(height * 10) / 10,
          floors,
          description:
            'Трёхмерный объект городской среды г. Абакана. Высота и этажность рассчитаны по модели застройки и геоданным квартала.',
        });
        return;
      }

      // 3. Check district click
      if (map.getLayer('abakan-districts-fill')) {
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
            return;
          }
        }
      }
    });

    // Cursor feedback
    map.on('mousemove', (e) => {
      const interactiveLayers = [
        'abakan-landmarks-circle',
        'abakan-landmarks-label',
        'abakan-buildings-3d',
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

  // Update map style when mapStyleMode or atmosphere changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.setStyle(buildBaseStyle(mapStyleMode, atmosphere));
    threeLayerRef.current?.setAtmosphere(atmosphere);
  }, [mapStyleMode, atmosphere]);

  // Update layer visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (map.isStyleLoaded()) {
      applyLayerVisibility(map, layerVisibility);
    }
    threeLayerRef.current?.setVisibility(
      layerVisibility.customModels3D,
      layerVisibility.trafficPulses
    );
  }, [layerVisibility]);

  // Update custom OSM GeoJSON buildings when loaded
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource('abakan-buildings') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(customOsmGeoJSON ?? ABAKAN_BUILDINGS_GEOJSON);
    }
  }, [customOsmGeoJSON]);

  // Smooth camera orbit mode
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
      map.setBearing(map.getBearing() + dt * 8);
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

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      {/* Subtle atmospheric sky gradient vignette at top in sunset/night */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 transition-opacity duration-500"
        style={{
          background:
            atmosphere === 'night'
              ? 'linear-gradient(to bottom, rgba(2,6,23,0.72), transparent)'
              : atmosphere === 'sunset'
                ? 'linear-gradient(to bottom, rgba(88,28,135,0.28), transparent)'
                : 'linear-gradient(to bottom, rgba(15,23,42,0.18), transparent)',
        }}
      />
    </div>
  );
};
