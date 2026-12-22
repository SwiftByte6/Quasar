'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Layers, MapPin, QrCode, X } from 'lucide-react';
import { buildLocationQRUrl } from '@/features/campus/services/qrService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import { buildQrMatrix } from '@/features/campus/utils/qrMatrix';

export default function QRModal({
  location,
  kiosk,
  onClose,
  onSimulateScan,
  onActivateKioskStart,
  onOpenKioskPlan,
}) {
  const [copied, setCopied] = useState(false);

  const isKiosk = Boolean(kiosk?.kiosk);
  const touchpoint = kiosk?.touchpoint || null;

  const url = useMemo(() => {
    if (isKiosk) {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      return `${origin}/scan/${kiosk.kiosk.touchpointId}`;
    }
    return location ? buildLocationQRUrl(location.id) : '';
  }, [isKiosk, kiosk, location]);

  const matrix = useMemo(() => {
    if (isKiosk) return buildQrMatrix(url || `/scan/${kiosk.kiosk.touchpointId}`);
    if (location) return buildQrMatrix(url || `/scan/${location.id}`);
    return [];
  }, [isKiosk, kiosk, location, url]);

  const qrSize = matrix.length || 25;

  if (!location && !isKiosk) return null;

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-slate-950/95 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">
              {isKiosk ? 'Floor Map & QR Wayfinding Stand' : 'Physical Campus QR Anchor'}
            </h3>
          </div>
          <button onClick={onClose} aria-label="Close QR modal" className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {isKiosk ? (
          <div className="mt-3 text-xs text-slate-300">
            <strong className="text-white">
              {getFloorLabel(kiosk.kiosk.floorId)} · {kiosk.kiosk.locationLabel}
            </strong>
            <div className="text-[11px] text-slate-400">
              {touchpoint?.qrIdentifier || kiosk.kiosk.touchpointId} · You Are Here Kiosk
            </div>
          </div>
        ) : (
          <div className="mt-3 text-xs text-slate-300">
            <strong className="text-white">{location.roomNumber} · {location.name}</strong>
            <div className="text-[11px] text-slate-400">{getFloorLabel(location.floorId)} · Wing {location.wing}</div>
          </div>
        )}

        <div className="mt-4 flex flex-col items-center rounded-2xl bg-white p-4">
          <svg viewBox={`-2 -2 ${qrSize + 4} ${qrSize + 4}`} className="h-36 w-36" shapeRendering="crispEdges">
            {matrix.map((row, r) =>
              row.map((on, c) =>
                on ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null
              )
            )}
          </svg>
          {isKiosk && (
            <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Scan to open mobile route from {getFloorLabel(kiosk.kiosk.floorId)}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-300">
          <span className="flex-1 truncate font-mono">{url}</span>
          <button onClick={copyUrl} className="shrink-0 rounded bg-white/10 p-1 hover:bg-white/20" title="Copy QR Link">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>

        {isKiosk ? (
          <div className="mt-3 space-y-2">
            <button
              onClick={() => {
                if (touchpoint) onActivateKioskStart?.(touchpoint);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Set Stand as My Starting Point</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onOpenKioskPlan?.(kiosk.kiosk.floorId);
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Layers className="h-3.5 w-3.5 text-sky-400" />
                <span>Floor Map</span>
              </button>
              <Link
                href={`/scan/${encodeURIComponent(kiosk.kiosk.touchpointId)}`}
                className="flex items-center justify-center gap-1.5 rounded-full bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Mobile Guide</span>
              </Link>
            </div>
          </div>
        ) : (
          <button
            onClick={() => {
              onSimulateScan?.(location);
              onClose();
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Set as My Current QR Location</span>
          </button>
        )}
      </div>
    </div>
  );
}
