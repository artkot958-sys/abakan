import React from 'react';
import {
  Camera,
  Compass,
  Footprints,
  Globe2,
  Layers,
  Map as MapIcon,
  Moon,
  Orbit,
  Pause,
  Play,
  Satellite,
  Sun,
  Sunrise,
} from 'lucide-react';
import type { AtmosphereMode, MapStyleMode } from '../types/abakan';

interface TopBarProps {
  mapStyleMode: MapStyleMode;
  onChangeMapStyle: (mode: MapStyleMode) => void;
  atmosphere: AtmosphereMode;
  onChangeAtmosphere: (mode: AtmosphereMode) => void;
  isTourActive: boolean;
  onToggleTour: () => void;
  isOrbiting: boolean;
  onToggleOrbit: () => void;
  firstPersonMode: boolean;
  onToggleFirstPerson: () => void;
  panoramaOpen: boolean;
  onTogglePanorama: () => void;
  tourStepLabel: string | null;
}

export const TopBar: React.FC<TopBarProps> = ({
  mapStyleMode,
  onChangeMapStyle,
  atmosphere,
  onChangeAtmosphere,
  isTourActive,
  onToggleTour,
  isOrbiting,
  onToggleOrbit,
  firstPersonMode,
  onToggleFirstPerson,
  panoramaOpen,
  onTogglePanorama,
  tourStepLabel,
}) => {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 p-3 sm:px-4">
      {/* Brand */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-slate-700/60 bg-slate-950/85 px-3.5 py-2 shadow-xl backdrop-blur-xl">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white shadow-md shadow-sky-500/25">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-wide text-white sm:text-base">
              АБАКАН <span className="text-sky-400">3D</span>
            </h1>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
              DIGITAL TWIN
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Республика Хакасия · 53.721° N, 91.442° E
          </p>
        </div>
      </div>

      {/* Tour indicator */}
      {isTourActive && tourStepLabel && (
        <div className="pointer-events-auto hidden md:flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-950/85 px-4 py-1.5 text-xs font-medium text-sky-200 shadow-lg backdrop-blur-xl">
          <span className="h-2 w-2 animate-ping rounded-full bg-sky-400" />
          <span>3D-экскурсия: {tourStepLabel}</span>
        </div>
      )}

      {/* Right Controls */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        {/* Map Mode Switcher */}
        <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/85 p-1 shadow-xl backdrop-blur-xl">
          <button
            onClick={() => onChangeMapStyle('google3d')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              mapStyleMode === 'google3d'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Текстуры Google Карт на 3D-рельефе + цветные 3D-здания и дороги"
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Google 3D</span>
          </button>
          <button
            onClick={() => onChangeMapStyle('osm3d')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              mapStyleMode === 'osm3d'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Векторная 3D-карта с проработанными дорогами и зданиями"
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Карта 3D</span>
          </button>
          <button
            onClick={() => onChangeMapStyle('digital')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              mapStyleMode === 'digital'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Тёмный цифровой неон-чертёж города"
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Цифровой 3D</span>
          </button>
          <button
            onClick={() => onChangeMapStyle('satellite')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              mapStyleMode === 'satellite'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Космическая спутниковая съёмка + 3D-объекты"
          >
            <Satellite className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Спутник</span>
          </button>
        </div>

        {/* Atmosphere Switcher */}
        <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/85 p-1 shadow-xl backdrop-blur-xl">
          <button
            onClick={() => onChangeAtmosphere('day')}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              atmosphere === 'day'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Дневное освещение"
          >
            <Sun className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">День</span>
          </button>
          <button
            onClick={() => onChangeAtmosphere('sunset')}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              atmosphere === 'sunset'
                ? 'bg-orange-500 text-white'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Закат над Енисеем"
          >
            <Sunrise className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Закат</span>
          </button>
          <button
            onClick={() => onChangeAtmosphere('night')}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              atmosphere === 'night'
                ? 'bg-indigo-500 text-white'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
            title="Ночной неон"
          >
            <Moon className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Ночь</span>
          </button>
        </div>

        {/* First-person, Panorama, Orbit & Tour buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onToggleFirstPerson}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-xl backdrop-blur-xl transition ${
              firstPersonMode
                ? 'border-emerald-400/70 bg-emerald-500 text-slate-950'
                : 'border-emerald-500/40 bg-slate-950/85 text-emerald-300 hover:bg-emerald-500/20'
            }`}
            title="Прогулка по улицам Абакана от 1-го лица (WASD + обзор 360°)"
          >
            <Footprints className="h-3.5 w-3.5" />
            <span>От 1-го лица</span>
          </button>

          <button
            onClick={onTogglePanorama}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-xl backdrop-blur-xl transition ${
              panoramaOpen
                ? 'border-amber-400/70 bg-amber-500 text-slate-950'
                : 'border-amber-500/40 bg-slate-950/85 text-amber-300 hover:bg-amber-500/20'
            }`}
            title="Уличная панорама Яндекс Карт в текущей точке"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Панорама</span>
          </button>

          <button
            onClick={onToggleOrbit}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-xl backdrop-blur-xl transition ${
              isOrbiting
                ? 'border-sky-400/60 bg-sky-500/25 text-sky-200'
                : 'border-slate-700/60 bg-slate-950/85 text-slate-200 hover:bg-slate-800/90'
            }`}
            title="Плавное вращение камеры на 360°"
          >
            <Orbit className={`h-3.5 w-3.5 ${isOrbiting ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">360°</span>
          </button>

          <button
            onClick={onToggleTour}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-xl backdrop-blur-xl transition ${
              isTourActive
                ? 'border-rose-400/60 bg-rose-500/90 text-white'
                : 'border-sky-400/40 bg-gradient-to-r from-sky-500 to-indigo-600 text-white hover:brightness-110'
            }`}
          >
            {isTourActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isTourActive ? 'Стоп облёта' : '3D-облёт'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
