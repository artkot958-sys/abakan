import React, { useMemo, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  Landmark,
  Layers,
  MapPin,
  Mountain,
  Plane,
  RefreshCw,
  Search,
  Trees,
  Trophy,
} from 'lucide-react';
import { ABAKAN_DISTRICTS, ABAKAN_LANDMARKS } from '../data/abakanGeo';
import type {
  AbakanDistrict,
  AbakanLandmark,
  LandmarkCategory,
  LayerVisibility,
} from '../types/abakan';

interface SidebarProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  selectedLandmarkId?: string;
  onSelectLandmark: (lm: AbakanLandmark) => void;
  onSelectDistrict: (d: AbakanDistrict) => void;
  layerVisibility: LayerVisibility;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  onFetchLiveOsm: () => void;
  onResetBuildings: () => void;
  osmLoading: boolean;
  osmStatus: string | null;
  isUsingLiveOsm: boolean;
}

const CATEGORY_LABELS: Record<LandmarkCategory | 'all', string> = {
  all: 'Все',
  government: 'Власть',
  culture: 'Культура',
  park: 'Парки',
  sport: 'Спорт',
  transport: 'Транспорт',
  nature: 'Природа',
};

function getCategoryIcon(cat: LandmarkCategory) {
  switch (cat) {
    case 'government':
      return <Building2 className="h-4 w-4 text-sky-400" />;
    case 'culture':
      return <Landmark className="h-4 w-4 text-amber-400" />;
    case 'park':
      return <Trees className="h-4 w-4 text-emerald-400" />;
    case 'sport':
      return <Trophy className="h-4 w-4 text-purple-400" />;
    case 'transport':
      return <Plane className="h-4 w-4 text-cyan-400" />;
    case 'nature':
      return <Mountain className="h-4 w-4 text-lime-400" />;
  }
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggleOpen,
  selectedLandmarkId,
  onSelectLandmark,
  onSelectDistrict,
  layerVisibility,
  onToggleLayer,
  onFetchLiveOsm,
  onResetBuildings,
  osmLoading,
  osmStatus,
  isUsingLiveOsm,
}) => {
  const [tab, setTab] = useState<'landmarks' | 'districts' | 'layers'>('landmarks');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<LandmarkCategory | 'all'>('all');

  const filteredLandmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ABAKAN_LANDMARKS.filter((lm) => {
      const matchesCat = categoryFilter === 'all' || lm.category === categoryFilter;
      const matchesQuery =
        !q ||
        lm.name.toLowerCase().includes(q) ||
        lm.shortName.toLowerCase().includes(q) ||
        lm.address.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, categoryFilter]);

  const filteredDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ABAKAN_DISTRICTS.filter(
      (d) => !q || d.name.toLowerCase().includes(q) || d.type.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) {
    return (
      <button
        onClick={onToggleOpen}
        className="fixed left-3 top-20 z-20 flex items-center gap-2 rounded-xl border border-slate-700/60 bg-slate-950/85 px-3 py-2.5 text-xs font-semibold text-slate-100 shadow-xl backdrop-blur-xl transition hover:border-sky-400/50 hover:text-sky-300"
      >
        <ChevronRight className="h-4 w-4" />
        <span>Навигатор города</span>
      </button>
    );
  }

  return (
    <aside className="fixed bottom-16 left-3 top-20 z-20 flex w-80 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950/88 shadow-2xl backdrop-blur-xl">
      {/* Header & Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-2.5">
        <div className="flex gap-1">
          <button
            onClick={() => setTab('landmarks')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              tab === 'landmarks'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Объекты ({ABAKAN_LANDMARKS.length})
          </button>
          <button
            onClick={() => setTab('districts')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              tab === 'districts'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Районы ({ABAKAN_DISTRICTS.length})
          </button>
          <button
            onClick={() => setTab('layers')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              tab === 'layers'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Слои
          </button>
        </div>
        <button
          onClick={onToggleOpen}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          title="Свернуть панель"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Search bar for Landmarks / Districts */}
      {tab !== 'layers' && (
        <div className="border-b border-slate-800/80 p-3 space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'landmarks' ? 'Поиск объектов и улиц...' : 'Поиск микрорайона...'
              }
              className="w-full rounded-xl border border-slate-700/70 bg-slate-900/90 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500"
            />
          </div>

          {tab === 'landmarks' && (
            <div className="flex flex-wrap gap-1">
              {(Object.keys(CATEGORY_LABELS) as Array<LandmarkCategory | 'all'>).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                    categoryFilter === cat
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {tab === 'landmarks' &&
          filteredLandmarks.map((lm) => {
            const active = selectedLandmarkId === lm.id;
            return (
              <button
                key={lm.id}
                onClick={() => onSelectLandmark(lm)}
                className={`w-full rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-sky-400/60 bg-sky-500/15 shadow-md shadow-sky-900/30'
                    : 'border-slate-800/80 bg-slate-900/55 hover:border-slate-700 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800/90">
                    {getCategoryIcon(lm.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-slate-100">{lm.shortName}</p>
                      <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                        {lm.heightMeters} м
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">{lm.address}</p>
                  </div>
                </div>
              </button>
            );
          })}

        {tab === 'districts' &&
          filteredDistricts.map((d) => (
            <button
              key={d.id}
              onClick={() => onSelectDistrict(d)}
              className="w-full rounded-xl border border-slate-800/80 bg-slate-900/55 p-3 text-left transition hover:border-slate-700 hover:bg-slate-800/70"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                  />
                  <span className="text-xs font-semibold text-slate-100">{d.name}</span>
                </div>
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <p className="mt-1 text-[11px] text-sky-300/90">{d.type}</p>
              <div className="mt-1.5 flex items-center gap-3 text-[10px] text-slate-400">
                <span>{d.populationEst}</span>
                <span>·</span>
                <span>{d.avgFloors}</span>
              </div>
            </button>
          ))}

        {tab === 'layers' && (
          <div className="space-y-3 p-1">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Layers className="h-4 w-4 text-sky-400" />
                <span>Слои 3D-пространства</span>
              </div>

              {(
                [
                  ['buildings3D', '3D-застройка кварталов'],
                  ['customModels3D', '3D-архитектура (собор, музей, арена)'],
                  ['riversAndRelief', 'Реки Абакан/Енисей и гора Самохвал'],
                  ['streets', 'Улицы, магистрали и ж/д ветка'],
                  ['districts', 'Границы микрорайонов'],
                  ['trafficPulses', 'Анимация транспортных потоков'],
                  ['labels', 'Подписи районов и объектов'],
                ] as Array<[keyof LayerVisibility, string]>
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-1.5 py-1 hover:bg-slate-800/60"
                >
                  <span className="text-xs text-slate-300">{label}</span>
                  <input
                    type="checkbox"
                    checked={layerVisibility[key]}
                    onChange={() => onToggleLayer(key)}
                    className="h-4 w-4 accent-sky-500 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="rounded-xl border border-sky-500/30 bg-sky-950/25 p-3 space-y-2">
              <p className="text-xs font-semibold text-sky-200">
                Реальные контуры OpenStreetMap
              </p>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Загрузите точные контуры и этажность реальных домов из базы OpenStreetMap для
                видимого сектора Абакана.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={onFetchLiveOsm}
                  disabled={osmLoading}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-400 disabled:opacity-50"
                >
                  <Download className={`h-3.5 w-3.5 ${osmLoading ? 'animate-bounce' : ''}`} />
                  <span>{osmLoading ? 'Загрузка...' : 'Загрузить здания OSM'}</span>
                </button>
                {isUsingLiveOsm && (
                  <button
                    onClick={onResetBuildings}
                    className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
                    title="Вернуть встроенную модель застройки"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {osmStatus && (
                <p className="text-[11px] text-sky-300/90 leading-snug">{osmStatus}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
