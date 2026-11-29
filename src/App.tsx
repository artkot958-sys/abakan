import React, { useCallback, useEffect, useRef, useState } from 'react';
import type maplibregl from 'maplibre-gl';
import { AbakanMap } from './components/AbakanMap';
import { BottomDock } from './components/BottomDock';
import { FirstPersonHUD } from './components/FirstPersonHUD';
import { InspectorCard } from './components/InspectorCard';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { YandexPanoramaPanel } from './components/YandexPanoramaPanel';
import { ABAKAN_CENTER, ABAKAN_LANDMARKS } from './data/abakanGeo';
import { fetchLiveOsmBuildings } from './map/abakanStyle';
import type {
  AbakanDistrict,
  AbakanLandmark,
  AtmosphereMode,
  LayerVisibility,
  MapStyleMode,
  SelectedFeatureInfo,
} from './types/abakan';

const TOUR_STOP_IDS = [
  'pervomayskaya',
  'cathedral',
  'sayany',
  'museum',
  'park-pkio',
  'samokhval',
  'kommunalny-bridge',
  'railway',
  'airport',
];

export const App: React.FC = () => {
  const mapRef = useRef<maplibregl.Map | null>(null);

  // Default to Google Maps satellite ground textures + colorful Three.js 3D models
  const [mapStyleMode, setMapStyleMode] = useState<MapStyleMode>('google3d');
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('day');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isOrbiting, setIsOrbiting] = useState(false);
  const [isTourActive, setIsTourActive] = useState(false);
  const [firstPersonMode, setFirstPersonMode] = useState(false);
  const [firstPersonFast, setFirstPersonFast] = useState(false);
  const [panoramaOpen, setPanoramaOpen] = useState(false);
  const [panoramaLabel, setPanoramaLabel] = useState<string | undefined>(undefined);
  const [holdWalkAction, setHoldWalkAction] = useState<
    'forward' | 'backward' | 'left' | 'right' | 'turnLeft' | 'turnRight' | null
  >(null);
  const [tourIndex, setTourIndex] = useState(0);

  const [selectedInfo, setSelectedInfo] = useState<SelectedFeatureInfo | null>(null);
  const [customOsmGeoJSON, setCustomOsmGeoJSON] = useState<GeoJSON.FeatureCollection | null>(null);
  const [threeBuildingsCount, setThreeBuildingsCount] = useState(0);
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmStatus, setOsmStatus] = useState<string | null>(null);

  const [layerVisibility, setLayerVisibility] = useState<LayerVisibility>({
    buildings3D: true,
    customModels3D: true,
    districts: false,
    streets: true,
    riversAndRelief: true,
    trafficPulses: true,
    labels: true,
  });

  const [cameraState, setCameraState] = useState({
    lng: ABAKAN_CENTER[0],
    lat: ABAKAN_CENTER[1],
    zoom: 14.7,
    pitch: 60,
    bearing: -20,
  });

  const flyToLandmark = useCallback((lm: AbakanLandmark) => {
    setIsTourActive(false);
    setSelectedInfo({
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
    mapRef.current?.flyTo({
      center: lm.coordinates,
      zoom: lm.cameraZoom,
      pitch: lm.cameraPitch,
      bearing: lm.cameraBearing,
      duration: 2100,
      essential: true,
    });
  }, []);

  const flyToDistrict = useCallback((d: AbakanDistrict) => {
    setIsTourActive(false);
    setSelectedInfo({
      title: d.name,
      subtitle: d.type,
      category: 'district',
      coordinates: d.center,
      description: d.description,
      highlights: [`Население: ${d.populationEst}`, `Этажность: ${d.avgFloors}`],
      isDistrict: true,
    });
    mapRef.current?.flyTo({
      center: d.center,
      zoom: 14.6,
      pitch: 56,
      bearing: -18,
      duration: 1900,
      essential: true,
    });
  }, []);

  useEffect(() => {
    if (!isTourActive) return;

    const visitStop = (idx: number) => {
      const lmId = TOUR_STOP_IDS[idx % TOUR_STOP_IDS.length];
      const lm = ABAKAN_LANDMARKS.find((item) => item.id === lmId);
      if (!lm || !mapRef.current) return;

      setSelectedInfo({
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

      mapRef.current.flyTo({
        center: lm.coordinates,
        zoom: lm.cameraZoom - 0.3,
        pitch: lm.cameraPitch,
        bearing: lm.cameraBearing,
        duration: 2800,
        essential: true,
      });
    };

    visitStop(tourIndex);
    const timer = window.setInterval(() => {
      setTourIndex((prev) => {
        const next = (prev + 1) % TOUR_STOP_IDS.length;
        visitStop(next);
        return next;
      });
    }, 5200);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTourActive]);

  const handleToggleLayer = useCallback((key: keyof LayerVisibility) => {
    setLayerVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleFetchLiveOsm = useCallback(async () => {
    const map = mapRef.current;
    if (!map) return;
    setOsmLoading(true);
    setOsmStatus('Запрос точных контуров зданий из OpenStreetMap...');
    try {
      const geojson = await fetchLiveOsmBuildings(map.getBounds());
      if (geojson.features.length === 0) {
        setOsmStatus('В этой области здания OSM не найдены — приблизьте центр Абакана.');
      } else {
        setCustomOsmGeoJSON(geojson);
        setOsmStatus(`Загружено ${geojson.features.length} реальных 3D-зданий из OpenStreetMap!`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Сетевая ошибка';
      setOsmStatus(`Ошибка Overpass (${msg}). Используются векторные 3D-здания OpenFreeMap.`);
    } finally {
      setOsmLoading(false);
    }
  }, []);

  const handleResetBuildings = useCallback(() => {
    setCustomOsmGeoJSON(null);
    setOsmStatus('Используются векторные 3D-здания OpenFreeMap (OSM).');
  }, []);

  const handleToggleFirstPerson = useCallback(() => {
    setIsTourActive(false);
    setIsOrbiting(false);
    setFirstPersonMode((prev) => {
      const next = !prev;
      if (prev && mapRef.current) {
        mapRef.current.flyTo({
          zoom: 15.8,
          pitch: 60,
          duration: 850,
          essential: true,
        });
      }
      return next;
    });
  }, []);

  const handleFirstPersonStep = useCallback((forward: number, strafe: number, turnDeg: number) => {
    const map = mapRef.current;
    if (!map) return;
    if (turnDeg !== 0) {
      map.easeTo({ bearing: map.getBearing() + turnDeg, duration: 180 });
    }
    if (forward !== 0 || strafe !== 0) {
      const bRad = (map.getBearing() * Math.PI) / 180;
      const dNorth = forward * Math.cos(bRad) - strafe * Math.sin(bRad);
      const dEast = forward * Math.sin(bRad) + strafe * Math.cos(bRad);
      const c = map.getCenter();
      const cosLat = Math.cos((c.lat * Math.PI) / 180);
      map.easeTo({
        center: [c.lng + dEast / (111320 * cosLat), c.lat + dNorth / 111320],
        duration: 180,
      });
    }
  }, []);

  const currentTourLandmark = isTourActive
    ? ABAKAN_LANDMARKS.find((l) => l.id === TOUR_STOP_IDS[tourIndex % TOUR_STOP_IDS.length])
        ?.shortName ?? null
    : null;

  const buildingsLabel =
    threeBuildingsCount > 0
      ? `3D-модели: ${threeBuildingsCount} домов, ТЦ, отелей`
      : customOsmGeoJSON
        ? `OSM: ${customOsmGeoJSON.features.length} зданий`
        : 'Загрузка 3D-зданий...';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      <AbakanMap
        mapStyleMode={mapStyleMode}
        atmosphere={atmosphere}
        layerVisibility={layerVisibility}
        isOrbiting={isOrbiting}
        firstPersonMode={firstPersonMode}
        firstPersonFast={firstPersonFast}
        holdWalkAction={holdWalkAction}
        onExitFirstPerson={() => {
          setFirstPersonMode(false);
          mapRef.current?.flyTo({ zoom: 15.8, pitch: 60, duration: 850 });
        }}
        customOsmGeoJSON={customOsmGeoJSON}
        onSelectFeature={(info) => {
          setIsTourActive(false);
          setSelectedInfo(info);
        }}
        onCameraChange={setCameraState}
        onThreeBuildingsLoaded={setThreeBuildingsCount}
        mapRefOut={mapRef}
      />

      <TopBar
        mapStyleMode={mapStyleMode}
        onChangeMapStyle={setMapStyleMode}
        atmosphere={atmosphere}
        onChangeAtmosphere={setAtmosphere}
        isTourActive={isTourActive}
        onToggleTour={() => {
          setIsOrbiting(false);
          setFirstPersonMode(false);
          setIsTourActive((v) => !v);
        }}
        isOrbiting={isOrbiting}
        onToggleOrbit={() => {
          setIsTourActive(false);
          setFirstPersonMode(false);
          setIsOrbiting((v) => !v);
        }}
        firstPersonMode={firstPersonMode}
        onToggleFirstPerson={handleToggleFirstPerson}
        panoramaOpen={panoramaOpen}
        onTogglePanorama={() => {
          setPanoramaLabel(undefined);
          setPanoramaOpen((v) => !v);
        }}
        tourStepLabel={currentTourLandmark}
      />

      <Sidebar
        isOpen={sidebarOpen}
        onToggleOpen={() => setSidebarOpen((v) => !v)}
        selectedLandmarkId={selectedInfo?.landmarkId}
        onSelectLandmark={(lm) => {
          setFirstPersonMode(false);
          flyToLandmark(lm);
        }}
        onSelectDistrict={(d) => {
          setFirstPersonMode(false);
          flyToDistrict(d);
        }}
        layerVisibility={layerVisibility}
        onToggleLayer={handleToggleLayer}
        onFetchLiveOsm={handleFetchLiveOsm}
        onResetBuildings={handleResetBuildings}
        osmLoading={osmLoading}
        osmStatus={osmStatus}
        isUsingLiveOsm={customOsmGeoJSON !== null}
      />

      <InspectorCard
        info={selectedInfo}
        onClose={() => setSelectedInfo(null)}
        onFlyCloser={(coords) => {
          setIsTourActive(false);
          setFirstPersonMode(false);
          mapRef.current?.flyTo({
            center: coords,
            zoom: 16.6,
            pitch: 64,
            duration: 1400,
          });
        }}
        onOpenPanorama={(coords, title) => {
          mapRef.current?.flyTo({
            center: coords,
            zoom: 18.2,
            pitch: 70,
            duration: 1000,
          });
          setPanoramaLabel(title);
          setPanoramaOpen(true);
        }}
      />

      {firstPersonMode && (
        <FirstPersonHUD
          bearing={cameraState.bearing}
          isFast={firstPersonFast}
          panoramaOpen={panoramaOpen}
          onTogglePanorama={() => {
            setPanoramaLabel('Улица');
            setPanoramaOpen((v) => !v);
          }}
          onToggleFast={() => setFirstPersonFast((v) => !v)}
          onStep={handleFirstPersonStep}
          onHoldAction={setHoldWalkAction}
          onTeleport={(coords, bearing, label) => {
            setPanoramaLabel(label);
            mapRef.current?.flyTo({
              center: coords,
              zoom: 19.6,
              pitch: 84,
              bearing,
              duration: 1200,
              essential: true,
            });
          }}
          onExit={() => {
            setFirstPersonMode(false);
            mapRef.current?.flyTo({ zoom: 15.8, pitch: 60, duration: 850 });
          }}
        />
      )}

      {panoramaOpen && (
        <YandexPanoramaPanel
          lng={cameraState.lng}
          lat={cameraState.lat}
          bearing={cameraState.bearing}
          label={panoramaLabel}
          onClose={() => setPanoramaOpen(false)}
        />
      )}

      {/* Color Legend (desktop bottom-right) */}
      <div className="pointer-events-none fixed bottom-14 right-3 z-10 hidden md:flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-200 shadow-lg backdrop-blur-md">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#fb923c]" />
          Магазины
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#9333ea] ring-1 ring-amber-400" />
          Гостиницы
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#f5e3c8]" />
          Жилые дома
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#dc6246]" />
          Частный сектор
        </span>
      </div>

      <BottomDock
        camera={cameraState}
        buildingsLabel={buildingsLabel}
        onSetPitch={(pitch) => mapRef.current?.setPitch(pitch)}
        onResetNorth={() => mapRef.current?.easeTo({ bearing: 0, duration: 600 })}
        onZoomIn={() => mapRef.current?.zoomIn({ duration: 300 })}
        onZoomOut={() => mapRef.current?.zoomOut({ duration: 300 })}
        onResetOverview={() => {
          setIsTourActive(false);
          setFirstPersonMode(false);
          mapRef.current?.flyTo({
            center: ABAKAN_CENTER,
            zoom: 14.5,
            pitch: 60,
            bearing: -20,
            duration: 1600,
          });
        }}
      />
    </div>
  );
};

export default App;
