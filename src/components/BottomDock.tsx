import React from 'react';
import { Compass, Home, Minus, Plus } from 'lucide-react';

interface BottomDockProps {
  camera: {
    lng: number;
    lat: number;
    zoom: number;
    pitch: number;
    bearing: number;
  };
  onSetPitch: (pitch: number) => void;
  onResetNorth: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetOverview: () => void;
  buildingCount: number;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  camera,
  onSetPitch,
  onResetNorth,
  onZoomIn,
  onZoomOut,
  onResetOverview,
  buildingCount,
}) => {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-2 p-3 sm:px-4">
      {/* Telemetry Badge */}
      <div className="pointer-events-auto hidden md:flex items-center gap-3 rounded-xl border border-slate-700/60 bg-slate-950/85 px-3 py-2 text-[11px] text-slate-300 shadow-xl backdrop-blur-xl">
        <span className="font-mono">
          {camera.lat.toFixed(4)}° N, {camera.lng.toFixed(4)}° E
        </span>
        <span className="text-slate-600">|</span>
        <span>Zoom {camera.zoom.toFixed(1)}</span>
        <span className="text-slate-600">|</span>
        <span>Наклон {Math.round(camera.pitch)}°</span>
        <span className="text-slate-600">|</span>
        <span className="text-sky-300 font-medium">{buildingCount} 3D-объектов</span>
      </div>

      {/* Camera 3D Controls */}
      <div className="pointer-events-auto ml-auto flex flex-wrap items-center gap-2 rounded-2xl border border-slate-700/60 bg-slate-950/85 px-3 py-2 shadow-xl backdrop-blur-xl">
        {/* 2D -> 3D Tilt Slider */}
        <div className="flex items-center gap-2 pr-2 border-r border-slate-800">
          <span className="text-[11px] font-semibold text-slate-400">2D</span>
          <input
            type="range"
            min={0}
            max={75}
            value={Math.round(camera.pitch)}
            onChange={(e) => onSetPitch(Number(e.target.value))}
            className="w-20 sm:w-24 accent-sky-400 cursor-pointer"
            title="Угол наклона 3D-пространства"
          />
          <span className="text-[11px] font-semibold text-sky-400">3D</span>
        </div>

        {/* Zoom & Compass */}
        <button
          onClick={onZoomIn}
          className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          title="Приблизить"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          onClick={onZoomOut}
          className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          title="Отдалить"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          onClick={onResetNorth}
          className="flex items-center gap-1 rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          title="Ориентация на север"
        >
          <Compass
            className="h-4 w-4 text-sky-400 transition-transform"
            style={{ transform: `rotate(${-camera.bearing}deg)` }}
          />
        </button>
        <button
          onClick={onResetOverview}
          className="flex items-center gap-1.5 rounded-xl bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          title="Панорама всего Абакана"
        >
          <Home className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden sm:inline">Весь Абакан</span>
        </button>
      </div>
    </div>
  );
};
