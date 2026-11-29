import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Footprints,
  LogOut,
  MapPin,
  RotateCcw,
  RotateCw,
  Zap,
} from 'lucide-react';

interface FirstPersonHUDProps {
  bearing: number;
  isFast: boolean;
  panoramaOpen: boolean;
  onTogglePanorama: () => void;
  onToggleFast: () => void;
  onStep: (forward: number, strafe: number, turnDeg: number) => void;
  onHoldAction: (
    action: 'forward' | 'backward' | 'left' | 'right' | 'turnLeft' | 'turnRight' | null
  ) => void;
  onTeleport: (coords: [number, number], bearing: number, label: string) => void;
  onExit: () => void;
}

const STREET_SPOTS: Array<{ label: string; coords: [number, number]; bearing: number }> = [
  { label: 'Пр. Ленина', coords: [91.4452, 53.7218], bearing: -68 },
  { label: 'Первомайская пл.', coords: [91.4424, 53.7204], bearing: -15 },
  { label: 'Ул. Щетинкина', coords: [91.4416, 53.7262], bearing: -20 },
  { label: 'Преображенский собор', coords: [91.4271, 53.7412], bearing: 10 },
  { label: 'Парк отдыха', coords: [91.4832, 53.7135], bearing: 25 },
  { label: 'Гора Самохвал', coords: [91.5126, 53.7018], bearing: -55 },
];

function getCompassCardinal(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  const dirs = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
  return dirs[Math.round(norm / 45) % 8];
}

export const FirstPersonHUD: React.FC<FirstPersonHUDProps> = ({
  bearing,
  isFast,
  panoramaOpen,
  onTogglePanorama,
  onToggleFast,
  onStep,
  onHoldAction,
  onTeleport,
  onExit,
}) => {
  return (
    <>
      {/* Subtle Center Crosshair */}
      <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
        <div className="h-2 w-2 rounded-full border border-white/80 bg-sky-400/70 shadow-sm" />
      </div>

      {/* Top Street Banner */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex justify-center px-3">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-slate-950/90 px-4 py-2 text-xs text-slate-100 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
            <Footprints className="h-4 w-4" />
            <span>Вид от 1-го лица</span>
          </div>
          <span className="text-slate-600">|</span>
          <span className="hidden sm:inline text-slate-300">
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">WASD</kbd>{' '}
            ходьба ·{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">Q / E</kbd>{' '}
            или мышь — обзор 360°
          </span>
          <span className="rounded-lg bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-sky-300">
            {getCompassCardinal(bearing)} ({Math.round(((bearing % 360) + 360) % 360)}°)
          </span>
          <button
            onClick={onTogglePanorama}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
              panoramaOpen
                ? 'bg-amber-400 text-slate-950'
                : 'bg-amber-500/90 text-slate-950 hover:bg-amber-400'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Панорама Яндекса</span>
          </button>
          <button
            onClick={onExit}
            className="flex items-center gap-1 rounded-xl bg-rose-500/90 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Выйти (Esc)</span>
          </button>
        </div>
      </div>

      {/* Bottom Controls: Quick Street Teleports + D-Pad */}
      <div className="pointer-events-none fixed inset-x-0 bottom-14 z-20 flex flex-col items-center gap-2 px-3 sm:bottom-16">
        {/* Quick street teleports */}
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-700/60 bg-slate-950/85 p-1.5 shadow-xl backdrop-blur-xl">
          {STREET_SPOTS.map((spot) => (
            <button
              key={spot.label}
              onClick={() => onTeleport(spot.coords, spot.bearing, spot.label)}
              className="flex items-center gap-1 rounded-xl bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-sky-500 hover:text-white"
            >
              <MapPin className="h-3 w-3 text-sky-400" />
              <span>{spot.label}</span>
            </button>
          ))}
        </div>

        {/* Touch/Mouse Walk Pad */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-slate-700/60 bg-slate-950/88 p-2 shadow-2xl backdrop-blur-xl">
          <button
            onMouseDown={() => onHoldAction('turnLeft')}
            onMouseUp={() => onHoldAction(null)}
            onMouseLeave={() => onHoldAction(null)}
            onTouchStart={() => onHoldAction('turnLeft')}
            onTouchEnd={() => onHoldAction(null)}
            onClick={() => onStep(0, 0, -15)}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 active:bg-sky-500"
            title="Поворот влево (Q)"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onMouseDown={() => onHoldAction('left')}
            onMouseUp={() => onHoldAction(null)}
            onMouseLeave={() => onHoldAction(null)}
            onTouchStart={() => onHoldAction('left')}
            onTouchEnd={() => onHoldAction(null)}
            onClick={() => onStep(0, -6, 0)}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 active:bg-sky-500"
            title="Шаг влево (A)"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            onMouseDown={() => onHoldAction('forward')}
            onMouseUp={() => onHoldAction(null)}
            onMouseLeave={() => onHoldAction(null)}
            onTouchStart={() => onHoldAction('forward')}
            onTouchEnd={() => onHoldAction(null)}
            onClick={() => onStep(8, 0, 0)}
            className="rounded-xl bg-sky-500 px-3 py-2 text-white hover:bg-sky-400 active:bg-sky-300"
            title="Вперёд (W)"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            onMouseDown={() => onHoldAction('backward')}
            onMouseUp={() => onHoldAction(null)}
            onMouseLeave={() => onHoldAction(null)}
            onTouchStart={() => onHoldAction('backward')}
            onTouchEnd={() => onHoldAction(null)}
            onClick={() => onStep(-8, 0, 0)}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 active:bg-sky-500"
            title="Назад (S)"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            onMouseDown={() => onHoldAction('right')}
            onMouseUp={() => onHoldAction(null)}
            onMouseLeave={() => onHoldAction(null)}
            onTouchStart={() => onHoldAction('right')}
            onTouchEnd={() => onHoldAction(null)}
            onClick={() => onStep(0, 6, 0)}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 active:bg-sky-500"
            title="Шаг вправо (D)"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onMouseDown={() => onHoldAction('turnRight')}
            onMouseUp={() => onHoldAction(null)}
            onMouseLeave={() => onHoldAction(null)}
            onTouchStart={() => onHoldAction('turnRight')}
            onTouchEnd={() => onHoldAction(null)}
            onClick={() => onStep(0, 0, 15)}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 active:bg-sky-500"
            title="Поворот вправо (E)"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <button
            onClick={onToggleFast}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
              isFast ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Ускоренный шаг (Shift)"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>x2.5</span>
          </button>
        </div>
      </div>
    </>
  );
};
