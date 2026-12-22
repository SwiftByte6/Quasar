'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Lock, Printer, QrCode, RefreshCw } from 'lucide-react';
import { getBuildingInfo } from '@/features/campus/services/locationService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import { buildQrMatrix } from '@/features/campus/utils/qrMatrix';

export default function AdminQRView() {
  const building = useMemo(() => getBuildingInfo(), []);
  const [passcode, setPasscode] = useState('');
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState('');
  const [touchpoints, setTouchpoints] = useState([]);
  const [selectedTp, setSelectedTp] = useState(null);
  const [includeAll, setIncludeAll] = useState(false);

  const loadTouchpoints = async (code, allFlag = includeAll) => {
    const res = await fetch(`/api/admin/qr?all=${allFlag ? '1' : '0'}`, {
      headers: { 'x-admin-passcode': code },
    });
    if (!res.ok) {
      setAuthError('Invalid admin passcode.');
      return false;
    }
    const data = await res.json();
    setTouchpoints(data.touchpoints || []);
    setSelectedTp((prev) => prev || data.touchpoints?.[0] || null);
    setAuthed(true);
    setAuthError('');
    return true;
  };

  const toggleStatus = async (tp) => {
    const nextStatus = tp.status === 'disabled' ? 'active' : 'disabled';
    const res = await fetch('/api/admin/qr', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ touchpointId: tp.touchpointId, status: nextStatus }),
    });
    if (res.ok) {
      await loadTouchpoints(passcode);
    }
  };

  const signPath = selectedTp ? `/scan/${selectedTp.touchpointId}` : '';
  const signUrl = useMemo(() => {
    if (!signPath) return '';
    if (typeof window !== 'undefined' && window.location?.origin) {
      return `${window.location.origin}${signPath}`;
    }
    return `https://vppcoe-campus.app${signPath}`;
  }, [signPath]);
  const matrix = useMemo(() => (selectedTp ? buildQrMatrix(signUrl) : []), [selectedTp, signUrl]);
  const qrSize = matrix.length || 25;

  const downloadSignSVG = () => {
    if (!selectedTp) return;
    const cell = 210 / qrSize;
    const rects = matrix
      .map((row, r) =>
        row
          .map((on, c) =>
            on
              ? `<rect x="${(55 + c * cell).toFixed(2)}" y="${(130 + r * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="#0f172a"/>`
              : ''
          )
          .join('')
      )
      .join('');

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="440" viewBox="0 0 320 440">
  <rect width="320" height="440" rx="16" fill="#ffffff" stroke="#1d4ed8" stroke-width="6"/>
  <rect x="0" y="0" width="320" height="72" rx="12" fill="#1d4ed8"/>
  <text x="160" y="34" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="800" text-anchor="middle">VPPCOE&amp;VA CAMPUS</text>
  <text x="160" y="56" fill="#dbeafe" font-family="system-ui, sans-serif" font-size="11" font-weight="600" text-anchor="middle">SCAN TO NAVIGATE</text>
  <text x="160" y="102" fill="#0f172a" font-family="system-ui, sans-serif" font-size="13" font-weight="700" text-anchor="middle">${selectedTp.title.replace(/&/g, '&amp;')}</text>
  ${rects}
  <text x="160" y="370" fill="#334155" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle">${getFloorLabel(selectedTp.floorId)} · Wing ${selectedTp.wing}</text>
  <text x="160" y="395" fill="#1d4ed8" font-family="monospace" font-size="12" font-weight="700" text-anchor="middle">${selectedTp.qrIdentifier} · ${selectedTp.touchpointId}</text>
  <text x="160" y="420" fill="#64748b" font-family="system-ui, sans-serif" font-size="10" text-anchor="middle">${signPath}</text>
</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTp.touchpointId}-sign.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-[26px] border border-black/[0.04] bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.09)]">
          <Link href="/more" className="inline-flex items-center gap-1 text-xs font-bold text-[#14161b] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to App</span>
          </Link>
          <div className="mt-4 flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#14161b]" />
            <h1 className="font-serif text-xl font-bold text-[#14161b]">Protected Campus Admin</h1>
          </div>
          <p className="mt-1 text-xs text-[#6e7480]">
            Manage physical QR touchpoints, active status, and printable VPPCOE&amp;VA signage.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadTouchpoints(passcode);
            }}
            className="mt-4 space-y-3"
          >
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter campus admin passcode"
              className="w-full rounded-full border border-black/[0.08] bg-[#f4f5f9] px-4 py-2.5 text-sm text-[#14161b] focus:border-[#14161b] focus:bg-white focus:outline-none"
            />
            {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-[#14161b] py-3 text-xs font-bold text-white hover:bg-black"
            >
              Unlock QR Management
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 text-[#14161b] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/more" className="inline-flex items-center gap-1 text-xs font-bold text-[#14161b] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Navigator</span>
            </Link>
            <h1 className="mt-1 font-serif text-2xl font-bold">{building.shortName} · QR Signage Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 rounded-full border border-black/[0.05] bg-white px-3.5 py-2 text-xs font-semibold shadow-xs">
              <input
                type="checkbox"
                checked={includeAll}
                onChange={(e) => {
                  setIncludeAll(e.target.checked);
                  loadTouchpoints(passcode, e.target.checked);
                }}
                className="accent-[#14161b]"
              />
              <span>Show all 111 rooms</span>
            </label>
            <button
              type="button"
              onClick={() => loadTouchpoints(passcode)}
              aria-label="Refresh touchpoints"
              className="rounded-full border border-black/[0.05] bg-white p-2.5 text-[#14161b] shadow-xs hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-5">
          {/* Touchpoint Directory */}
          <div className="max-h-[70vh] overflow-y-auto rounded-[24px] border border-black/[0.04] bg-white p-3 shadow-[0_8px_28px_rgba(15,23,42,0.06)] lg:col-span-3">
            <div className="space-y-1.5">
              {touchpoints.map((tp) => (
                <div
                  key={tp.touchpointId}
                  onClick={() => setSelectedTp(tp)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
                    selectedTp?.touchpointId === tp.touchpointId
                      ? 'border-[#1d4ed8] bg-[#eff6ff]'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-mono font-bold text-[#1d4ed8]">{tp.qrIdentifier}</span>
                      <span className="text-slate-500">{getFloorLabel(tp.floorId)}</span>
                    </div>
                    <div className="truncate text-xs font-bold text-[#1c232d]">{tp.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStatus(tp);
                    }}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      tp.status === 'disabled'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {tp.status === 'disabled' ? 'Disabled' : 'Active'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Printable Physical QR Signage Preview */}
          {selectedTp && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <QrCode className="h-4 w-4 text-[#1d4ed8]" />
                <span>Printable Campus Signage</span>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border-4 border-[#1d4ed8] bg-white text-center shadow-sm">
                <div className="bg-[#1d4ed8] px-4 py-3 text-white">
                  <div className="text-xs font-extrabold tracking-wider">VPPCOE&amp;VA CAMPUS</div>
                  <div className="text-[11px] font-semibold text-blue-100">SCAN TO NAVIGATE</div>
                </div>
                <div className="p-4">
                  <div className="text-sm font-bold text-[#1c232d]">{selectedTp.title}</div>
                  <div className="mt-3 flex justify-center">
                    <svg viewBox={`-2 -2 ${qrSize + 4} ${qrSize + 4}`} className="h-44 w-44 rounded-lg bg-white" shapeRendering="crispEdges">
                      {matrix.map((row, r) =>
                        row.map((on, c) =>
                          on ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null
                        )
                      )}
                    </svg>
                  </div>
                  <div className="mt-3 text-xs font-bold text-slate-700">
                    {getFloorLabel(selectedTp.floorId)} · Wing {selectedTp.wing}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold text-[#1d4ed8]">
                    {selectedTp.qrIdentifier} · {selectedTp.touchpointId}
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">{signPath}</div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={downloadSignSVG}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1d4ed8] py-2.5 text-xs font-bold text-white hover:bg-[#1e40af]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download SVG Sign</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
