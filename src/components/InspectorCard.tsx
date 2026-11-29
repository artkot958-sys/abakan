import React from 'react';
import { Building2, Calendar, Camera, Layers, MapPin, Navigation, Sparkles, X } from 'lucide-react';
import type { SelectedFeatureInfo } from '../types/abakan';

interface InspectorCardProps {
  info: SelectedFeatureInfo | null;
  onClose: () => void;
  onFlyCloser: (coords: [number, number]) => void;
  onOpenPanorama?: (coords: [number, number], title: string) => void;
}

export const InspectorCard: React.FC<InspectorCardProps> = ({
  info,
  onClose,
  onFlyCloser,
  onOpenPanorama,
}) => {
  if (!info) return null;

  return (
    <div className="fixed bottom-20 right-3 z-20 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-sky-400/35 bg-slate-950/90 shadow-2xl backdrop-blur-xl sm:bottom-auto sm:top-20">
      <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 bg-gradient-to-r from-sky-500/15 to-indigo-500/10 p-3.5">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
            <Sparkles className="h-3 w-3" />
            {info.subtitle}
          </span>
          <h2 className="mt-1.5 text-sm font-bold leading-snug text-white">{info.title}</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          title="Закрыть"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 p-3.5 text-xs">
        {info.address && (
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            <span>{info.address}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {info.heightMeters !== undefined && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                <Building2 className="h-3 w-3 text-sky-400" />
                <span>Высота</span>
              </div>
              <p className="mt-0.5 font-bold text-slate-100">{info.heightMeters} м</p>
            </div>
          )}
          {info.floors !== undefined && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                <Layers className="h-3 w-3 text-indigo-400" />
                <span>Этажи</span>
              </div>
              <p className="mt-0.5 font-bold text-slate-100">{info.floors}</p>
            </div>
          )}
          {info.yearBuilt && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                <Calendar className="h-3 w-3 text-amber-400" />
                <span>Год</span>
              </div>
              <p className="mt-0.5 font-bold text-slate-100">{info.yearBuilt}</p>
            </div>
          )}
        </div>

        <p className="leading-relaxed text-slate-300">{info.description}</p>

        {info.highlights && info.highlights.length > 0 && (
          <ul className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-900/60 p-2.5">
            {info.highlights.map((h, idx) => (
              <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between gap-1.5 pt-1">
          <span className="font-mono text-[10px] text-slate-500">
            {info.coordinates[1].toFixed(5)}° N, {info.coordinates[0].toFixed(5)}° E
          </span>
          <div className="flex items-center gap-1.5">
            {onOpenPanorama && (
              <button
                onClick={() => onOpenPanorama(info.coordinates, info.title)}
                className="flex items-center gap-1 rounded-xl bg-amber-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
                title="Открыть панораму Яндекс Карт у этого объекта"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Панорама</span>
              </button>
            )}
            <button
              onClick={() => onFlyCloser(info.coordinates)}
              className="flex items-center gap-1 rounded-xl bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-400"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>Приблизить</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
