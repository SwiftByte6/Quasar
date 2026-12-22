'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Camera, CameraOff, QrCode, Search } from 'lucide-react';
import { getFeaturedTouchpoints } from '@/features/campus/services/touchpointService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import MobileAppShell from '@/components/app/MobileAppShell';

export default function QRScannerView() {
  const router = useRouter();
  const touchpoints = useMemo(() => getFeaturedTouchpoints(), []);

  const [camState, setCamState] = useState('idle'); // 'idle' | 'active' | 'denied' | 'unsupported'
  const [manualCode, setManualCode] = useState('');
  const [filterText, setFilterText] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => stopCamera, []);

  const resolveScannedString = (raw) => {
    const text = (raw || '').trim();
    if (!text) return;
    const scanMatch = text.match(/\/scan\/([^/?#]+)/i);
    if (scanMatch) {
      router.push(`/scan/${encodeURIComponent(scanMatch[1])}`);
      return;
    }
    const locMatch = text.match(/[?&](?:loc|from)=([^&]+)/i);
    if (locMatch) {
      router.push(`/scan/${encodeURIComponent(locMatch[1])}`);
      return;
    }
    router.push(`/scan/${encodeURIComponent(text)}`);
  };

  const startCamera = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamState('unsupported');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamState('active');

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const tick = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length > 0 && codes[0].rawValue) {
              stopCamera();
              resolveScannedString(codes[0].rawValue);
              return;
            }
          } catch {
            // ignore frame detection glitch
          }
          if (streamRef.current) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    } catch {
      setCamState('denied');
    }
  };

  const filteredTouchpoints = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return touchpoints.slice(0, 14);
    return touchpoints
      .filter(
        (tp) =>
          tp.title.toLowerCase().includes(q) ||
          tp.touchpointId.toLowerCase().includes(q) ||
          tp.qrIdentifier.toLowerCase().includes(q) ||
          tp.floorId.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [filterText, touchpoints]);

  return (
    <MobileAppShell>
      <div className="mx-auto max-w-xl px-4 pb-8 pt-4 sm:px-6 sm:pt-6">
        <header>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
            Physical-to-Digital Verification
          </div>
          <h1 className="mt-0.5 font-serif text-[25px] font-bold leading-tight tracking-[-0.02em] text-[#14161b]">
            Scan Campus QR
          </h1>
          <p className="mt-1 text-xs text-[#6e7480]">
            Scan any VPPCOE&amp;VA hallway, lift lobby, or entrance QR plaque to verify your exact indoor starting point.
          </p>
        </header>

        {/* Camera Scanner Box */}
        <section className="mt-4 overflow-hidden rounded-[26px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.07)]">
          {camState === 'active' ? (
            <div className="relative overflow-hidden rounded-[20px] bg-slate-900">
              <video ref={videoRef} playsInline muted className="h-64 w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-44 w-44 rounded-3xl border-2 border-white/80 shadow-[0_0_0_999px_rgba(15,23,42,0.45)]" />
              </div>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setCamState('idle');
                }}
                className="absolute bottom-3 right-3 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#14161b] shadow"
              >
                Stop Camera
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-[20px] bg-[#f4f5f9] px-4 py-7 text-center">
              {camState === 'denied' ? (
                <>
                  <CameraOff className="h-8 w-8 text-rose-600" />
                  <h2 className="mt-2 font-serif text-lg font-bold text-[#14161b]">Camera Permission Denied</h2>
                  <p className="mt-1 max-w-xs text-xs text-[#6e7480]">
                    Allow camera access in browser settings or select your current touchpoint manually below.
                  </p>
                </>
              ) : (
                <>
                  <QrCode className="h-8 w-8 text-[#14161b]" />
                  <h2 className="mt-2 font-serif text-lg font-bold text-[#14161b]">
                    {camState === 'unsupported'
                      ? 'Camera Unavailable on This Device'
                      : 'Point Camera at a Campus QR Sign'}
                  </h2>
                  <p className="mt-1 max-w-xs text-xs text-[#6e7480]">
                    Scan with your camera or enter a plaque code below to set your indoor location.
                  </p>
                </>
              )}
              <button
                type="button"
                onClick={startCamera}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#14161b] px-6 py-2.5 text-xs font-bold text-white hover:bg-black"
              >
                <Camera className="h-4 w-4" />
                <span>Open QR Camera</span>
              </button>
            </div>
          )}

          {/* Manual Touchpoint Code Entry */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resolveScannedString(manualCode);
            }}
            className="mt-3 flex items-center gap-2 rounded-full border border-black/[0.06] bg-[#f4f5f9] p-1 pl-4"
          >
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Enter plaque ID (e.g. tp-main-entrance)"
              className="min-h-[36px] flex-1 bg-transparent text-xs text-[#14161b] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[36px] rounded-full bg-[#14161b] px-4 text-xs font-bold text-white hover:bg-black"
            >
              Verify
            </button>
          </form>
        </section>

        {/* Verified Physical Campus Touchpoints List */}
        <section className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6e7480]">
              Verified Campus Touchpoints
            </h2>
            <Link href="/admin" className="shrink-0 whitespace-nowrap text-xs font-bold text-[#14161b] hover:underline">
              QR Signage Admin →
            </Link>
          </div>

          <div className="mt-2 flex items-center gap-2 rounded-full border border-black/[0.05] bg-white px-4 py-2 shadow-xs">
            <Search className="h-4 w-4 text-[#14161b]" />
            <input
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter touchpoints by floor, lift, stair, or room..."
              className="w-full bg-transparent text-xs text-[#14161b] focus:outline-none"
            />
          </div>

          <div className="mt-2.5 space-y-2">
            {filteredTouchpoints.map((tp) => (
              <Link
                key={tp.touchpointId}
                href={`/scan/${encodeURIComponent(tp.touchpointId)}`}
                className="flex items-center justify-between gap-3 rounded-[20px] border border-black/[0.04] bg-white px-4 py-3 shadow-[0_4px_16px_rgba(15,23,42,0.05)] transition hover:scale-[1.01]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#14161b] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      {tp.qrIdentifier}
                    </span>
                    <span className="text-[11px] font-medium text-[#6e7480]">
                      {getFloorLabel(tp.floorId)} · Wing {tp.wing}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-sm font-semibold text-[#14161b]">
                    {tp.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6e7480]" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MobileAppShell>
  );
}
