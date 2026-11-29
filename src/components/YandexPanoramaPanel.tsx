import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ExternalLink,
  KeyRound,
  Maximize2,
  Minimize2,
  RefreshCw,
  X,
} from 'lucide-react';

interface YandexPanoramaPanelProps {
  lng: number;
  lat: number;
  bearing: number;
  label?: string;
  onClose: () => void;
}

const PANORAMA_SPOTS: Array<{ label: string; lng: number; lat: number; bearing: number }> = [
  { label: 'Первомайская пл.', lng: 91.4424, lat: 53.7204, bearing: 35 },
  { label: 'Пр. Ленина', lng: 91.4452, lat: 53.7218, bearing: -68 },
  { label: 'Собор', lng: 91.4271, lat: 53.7412, bearing: 10 },
  { label: 'Ж/д вокзал', lng: 91.4419, lat: 53.7138, bearing: 20 },
  { label: 'Сады Мечты', lng: 91.4316, lat: 53.7411, bearing: 45 },
  { label: 'Ул. Щетинкина', lng: 91.4416, lat: 53.7262, bearing: -20 },
];

declare global {
  interface Window {
    ymaps?: {
      ready: (cb: () => void) => void;
      panorama: {
        isSupported: () => boolean;
        locate: (
          point: [number, number]
        ) => Promise<Array<{ getPosition: () => [number, number] }>>;
        Player: new (
          el: HTMLElement,
          panorama: unknown,
          opts?: { direction?: [number, number]; controls?: string[] }
        ) => {
          destroy: () => void;
          setDirection: (dir: [number, number]) => void;
        };
      };
    };
  }
}

const API_KEY_STORAGE = 'abakan3d_yandex_apikey';

export const YandexPanoramaPanel: React.FC<YandexPanoramaPanelProps> = ({
  lng,
  lat,
  bearing,
  label,
  onClose,
}) => {
  const [pinnedCoords, setPinnedCoords] = useState<{
    lng: number;
    lat: number;
    bearing: number;
  }>({ lng, lat, bearing });
  const [isExpanded, setIsExpanded] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [apiKey, setApiKey] = useState<string>(
    () => (typeof window !== 'undefined' ? window.localStorage.getItem(API_KEY_STORAGE) || '' : '')
  );
  const [apiError, setApiError] = useState<string | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const playerInstanceRef = useRef<{ destroy: () => void } | null>(null);

  // Sync automatically when prop coordinates shift significantly (e.g. street teleport)
  useEffect(() => {
    const dist = Math.hypot(lng - pinnedCoords.lng, lat - pinnedCoords.lat);
    if (dist > 0.002) {
      setPinnedCoords({ lng, lat, bearing });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lng, lat]);

  const normBearing = Math.round(((pinnedCoords.bearing % 360) + 360) % 360);
  const lonStr = pinnedCoords.lng.toFixed(6);
  const latStr = pinnedCoords.lat.toFixed(6);

  const widgetUrl = `https://yandex.ru/map-widget/v1/?ll=${lonStr}%2C${latStr}&z=17&l=stv%2Csta&panorama%5Bpoint%5D=${lonStr}%2C${latStr}&panorama%5Bdirection%5D=${normBearing}%2C5&panorama%5Bspan%5D=110%2C65`;
  const directYandexUrl = `https://yandex.ru/maps/1095/abakan/?l=stv%2Csta&ll=${lonStr}%2C${latStr}&panorama%5Bpoint%5D=${lonStr}%2C${latStr}&panorama%5Bdirection%5D=${normBearing}%2C5&panorama%5Bspan%5D=110%2C65&z=17`;

  // Optional native ymaps.panorama.Player if user enters a Yandex Maps API key
  useEffect(() => {
    const trimmed = apiKey.trim();
    if (!trimmed || !playerContainerRef.current) return;

    let cancelled = false;
    setApiError(null);

    const mountPlayer = () => {
      if (cancelled || !window.ymaps || !playerContainerRef.current) return;
      window.ymaps.ready(async () => {
        if (cancelled || !window.ymaps || !playerContainerRef.current) return;
        if (!window.ymaps.panorama?.isSupported()) {
          setApiError('Браузер не поддерживает панорамы ymaps.');
          return;
        }
        try {
          const panoramas = await window.ymaps.panorama.locate([
            pinnedCoords.lat,
            pinnedCoords.lng,
          ]);
          if (cancelled || !playerContainerRef.current) return;
          if (!panoramas || panoramas.length === 0) {
            setApiError('Рядом с этой точкой нет уличной панорамы Яндекса — выберите ближайшую улицу.');
            return;
          }
          playerInstanceRef.current?.destroy();
          playerInstanceRef.current = new window.ymaps.panorama.Player(
            playerContainerRef.current,
            panoramas[0],
            { direction: [normBearing, 5] }
          );
        } catch (err) {
          setApiError(
            err instanceof Error
              ? `Ошибка API Яндекса: ${err.message}`
              : 'Не удалось загрузить панораму по API-ключу.'
          );
        }
      });
    };

    if (window.ymaps) {
      mountPlayer();
    } else {
      const existing = document.getElementById('ymaps-panorama-sdk');
      if (!existing) {
        const script = document.createElement('script');
        script.id = 'ymaps-panorama-sdk';
        script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(trimmed)}&lang=ru_RU`;
        script.async = true;
        script.onload = mountPlayer;
        script.onerror = () => setApiError('Не удалось загрузить Yandex Maps API JS.');
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      playerInstanceRef.current?.destroy();
      playerInstanceRef.current = null;
    };
  }, [apiKey, pinnedCoords.lat, pinnedCoords.lng, normBearing]);

  const handleSaveKey = (val: string) => {
    setApiKey(val);
    if (typeof window !== 'undefined') {
      if (val.trim()) {
        window.localStorage.setItem(API_KEY_STORAGE, val.trim());
      } else {
        window.localStorage.removeItem(API_KEY_STORAGE);
      }
    }
  };

  return (
    <div
      className={`fixed z-40 flex flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-slate-950/95 shadow-2xl backdrop-blur-xl transition-all ${
        isExpanded
          ? 'inset-4 sm:inset-8'
          : 'bottom-28 right-3 h-[340px] w-[360px] sm:h-[400px] sm:w-[460px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
            <Camera className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white">
              Панорама Яндекс Карт {label ? `· ${label}` : ''}
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              {latStr}° N, {lonStr}° E · азимут {normBearing}°
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setPinnedCoords({ lng, lat, bearing })}
            className="flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-medium text-sky-300 hover:bg-slate-700"
            title="Переместить панораму в текущую точку 3D-камеры"
          >
            <RefreshCw className="h-3 w-3" />
            <span className="hidden sm:inline">Сюда</span>
          </button>
          <button
            onClick={() => setShowKeyInput((v) => !v)}
            className={`rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 ${
              apiKey.trim() ? 'text-emerald-400' : ''
            }`}
            title="API-ключ Yandex Maps (опционально для ymaps.panorama)"
          >
            <KeyRound className="h-3.5 w-3.5" />
          </button>
          <a
            href={directYandexUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-lg bg-amber-500 px-2 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
            title="Открыть полную панораму в Яндекс Картах"
          >
            <span>Яндекс</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <button
            onClick={() => setIsExpanded((v) => !v)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
            title={isExpanded ? 'Свернуть' : 'Развернуть'}
          >
            {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
            title="Закрыть панораму"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Optional API Key Bar */}
      {showKeyInput && (
        <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/70 px-3 py-1.5 text-[11px]">
          <input
            type="text"
            value={apiKey}
            onChange={(e) => handleSaveKey(e.target.value)}
            placeholder="Вставьте API-ключ Яндекс.Карт (или оставьте пустым для виджета)"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-amber-400"
          />
          {apiKey && (
            <button
              onClick={() => handleSaveKey('')}
              className="rounded-lg bg-slate-800 px-2 py-1 text-slate-300 hover:bg-slate-700"
            >
              Сброс
            </button>
          )}
        </div>
      )}

      {/* Quick Street Panorama Spots */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/80 bg-slate-900/50 px-2 py-1.5">
        {PANORAMA_SPOTS.map((spot) => (
          <button
            key={spot.label}
            onClick={() =>
              setPinnedCoords({ lng: spot.lng, lat: spot.lat, bearing: spot.bearing })
            }
            className="shrink-0 rounded-lg bg-slate-800/90 px-2 py-0.5 text-[11px] font-medium text-slate-200 transition hover:bg-amber-500 hover:text-slate-950"
          >
            {spot.label}
          </button>
        ))}
      </div>

      {/* Panorama Viewer Body */}
      <div className="relative flex-1 bg-slate-900">
        {apiKey.trim() ? (
          <>
            <div ref={playerContainerRef} className="h-full w-full" />
            {apiError && (
              <div className="absolute inset-x-3 bottom-3 rounded-xl border border-rose-500/40 bg-slate-950/90 p-2.5 text-xs text-rose-200">
                {apiError}
              </div>
            )}
          </>
        ) : (
          <iframe
            key={widgetUrl}
            src={widgetUrl}
            title="Панорама Яндекс Карт — Абакан"
            className="h-full w-full border-0"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
    </div>
  );
};
