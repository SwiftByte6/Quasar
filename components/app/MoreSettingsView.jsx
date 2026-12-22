'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Accessibility,
  ArrowRight,
  Box,
  Compass,
  Download,
  Lock,
  MapPin,
  Mic,
  Palette,
  QrCode,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { getBuildingInfo } from '@/features/campus/services/locationService';
import { setAppState, updateAppPrefs, useAppSelector } from '@/features/campus/systems/AppNavigationStore';
import { triggerPwaInstall, usePwaState } from '@/components/app/PwaClientController';
import MobileAppShell from '@/components/app/MobileAppShell';

const ELEVENLABS_VOICES = [
  { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Sarah (Clear, Calm)' },
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Warm Guide)' },
  { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam (Deep, Steady)' },
];

export default function MoreSettingsView() {
  const router = useRouter();
  const prefs = useAppSelector((s) => s.prefs);
  const pwa = usePwaState();
  const building = getBuildingInfo();
  const [micStatus, setMicStatus] = useState('Unknown');
  const [locStatus, setLocStatus] = useState('Unknown');
  const [installNote, setInstallNote] = useState('');

  const checkMic = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop());
      setMicStatus('Granted');
    } catch {
      setMicStatus('Denied / Unavailable');
    }
  };

  const checkLoc = () => {
    if (!navigator.geolocation) {
      setLocStatus('Unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setLocStatus('Granted'),
      () => setLocStatus('Denied')
    );
  };

  return (
    <MobileAppShell>
      <div className="mx-auto max-w-xl px-4 pb-10 pt-4 sm:px-6 sm:pt-6">
        <header className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
              {building.shortName} · Preferences &amp; Tools
            </div>
            <h1 className="mt-0.5 font-serif text-[25px] font-bold leading-tight tracking-[-0.02em] text-[#14161b]">
              Settings &amp; Accessibility
            </h1>
          </div>
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_6px_18px_rgba(15,23,42,0.16)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/profile.jpg"
              alt="User profile"
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Language & Voice Guide */}
        <section className="mt-4 space-y-4 rounded-[24px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#14161b]">
            <Volume2 className="h-4 w-4 text-[#2563eb]" />
            <span>Campus Guide Voice &amp; Language</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6e7480]">Language</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {[
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'Hindi' },
                { id: 'mr', label: 'Marathi' },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => updateAppPrefs({ language: l.id })}
                  className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                    prefs.language === l.id
                      ? 'bg-[#14161b] text-white'
                      : 'bg-[#eceef4] text-[#14161b] hover:bg-slate-200'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="voice-select" className="block text-xs font-semibold text-[#6e7480]">
              Guide Voice Profile
            </label>
            <select
              id="voice-select"
              value={prefs.voiceId}
              onChange={(e) => updateAppPrefs({ voiceId: e.target.value })}
              className="mt-1.5 w-full rounded-full border border-black/[0.06] bg-[#f4f5f9] px-4 py-2 text-xs font-semibold text-[#14161b]"
            >
              {ELEVENLABS_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Voice Speed</span>
                <span className="font-mono font-semibold">{prefs.voiceSpeed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.7"
                max="1.2"
                step="0.05"
                value={prefs.voiceSpeed}
                onChange={(e) => updateAppPrefs({ voiceSpeed: Number(e.target.value) })}
                className="mt-1 w-full accent-[#1d4ed8]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Volume</span>
                <span className="font-mono font-semibold">{Math.round(prefs.voiceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={prefs.voiceVolume}
                onChange={(e) => updateAppPrefs({ voiceVolume: Number(e.target.value) })}
                className="mt-1 w-full accent-[#1d4ed8]"
              />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-3 text-xs">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="font-medium text-slate-700">Spoken Voice Guidance</span>
              <input
                type="checkbox"
                checked={prefs.voiceEnabled}
                onChange={(e) => updateAppPrefs({ voiceEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#1d4ed8]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between">
              <span className="font-medium text-slate-700">On-Screen Text Instructions</span>
              <input
                type="checkbox"
                checked={prefs.textGuidance}
                onChange={(e) => updateAppPrefs({ textGuidance: e.target.checked })}
                className="h-4 w-4 accent-[#1d4ed8]"
              />
            </label>
          </div>
        </section>

        {/* Accessibility & Routing */}
        <section className="mt-4 space-y-2.5 rounded-[24px] border border-black/[0.04] bg-white p-4 text-xs shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#14161b]">
            <Accessibility className="h-4 w-4 text-[#2563eb]" />
            <span>Accessibility &amp; Display</span>
          </div>

          <label className="flex cursor-pointer items-center justify-between pt-1">
            <span className="font-medium text-slate-700">Default to Step-Free Lift Routes</span>
            <input
              type="checkbox"
              checked={prefs.accessibleOnly}
              onChange={(e) => updateAppPrefs({ accessibleOnly: e.target.checked })}
              className="h-4 w-4 accent-[#14161b]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="font-medium text-slate-700">Larger Text</span>
            <input
              type="checkbox"
              checked={prefs.largerText}
              onChange={(e) => updateAppPrefs({ largerText: e.target.checked })}
              className="h-4 w-4 accent-[#14161b]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="font-medium text-slate-700">High Contrast Mode</span>
            <input
              type="checkbox"
              checked={prefs.highContrast}
              onChange={(e) => updateAppPrefs({ highContrast: e.target.checked })}
              className="h-4 w-4 accent-[#14161b]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="font-medium text-slate-700">Reduced Motion</span>
            <input
              type="checkbox"
              checked={prefs.reducedMotion}
              onChange={(e) => updateAppPrefs({ reducedMotion: e.target.checked })}
              className="h-4 w-4 accent-[#14161b]"
            />
          </label>
        </section>

        {/* Permissions */}
        <section className="mt-4 rounded-[24px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
          <h2 className="text-sm font-bold text-[#14161b]">Device Permissions</h2>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700">
                <Mic className="h-4 w-4 text-[#14161b]" />
                <span>Microphone ({micStatus})</span>
              </span>
              <button
                type="button"
                onClick={checkMic}
                className="rounded-full bg-[#eceef4] px-3 py-1 font-semibold text-[#14161b] hover:bg-slate-200"
              >
                Check Mic
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700">
                <MapPin className="h-4 w-4 text-[#2563eb]" />
                <span>Outdoor GPS Location ({locStatus})</span>
              </span>
              <button
                type="button"
                onClick={checkLoc}
                className="rounded-full bg-[#eceef4] px-3 py-1 font-semibold text-[#14161b] hover:bg-slate-200"
              >
                Check GPS
              </button>
            </div>
          </div>
        </section>

        {/* Install PWA & Offline Readiness */}
        <section className="mt-4 rounded-[24px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-[#14161b]">Install Mobile App (PWA)</div>
              <div className="mt-0.5 text-xs text-[#6e7480]">
                {pwa.isStandalone
                  ? 'Installed as standalone app · Offline cache ready'
                  : pwa.isIOS
                  ? 'In Safari, tap Share then "Add to Home Screen"'
                  : pwa.canPromptInstall
                  ? 'Ready to install to your home screen for quick campus launch'
                  : `Offline cache ${pwa.swRegistered ? 'active' : 'initializing'} · Use browser menu → Install App`}
              </div>
              {installNote && <div className="mt-1 text-[11px] font-semibold text-[#2563eb]">{installNote}</div>}
            </div>
            {!pwa.isStandalone && pwa.canPromptInstall && (
              <button
                type="button"
                onClick={async () => {
                  const outcome = await triggerPwaInstall();
                  if (outcome === 'accepted') setInstallNote('App installed on your device!');
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#14161b] px-4 py-2 text-xs font-bold text-white hover:bg-black"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Install</span>
              </button>
            )}
          </div>
        </section>

        {/* Campus Explorers & Protected Admin */}
        <section className="mt-4 space-y-2.5">
          <Link
            href="/campus"
            className="flex items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.05)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eceef4] text-[#14161b]">
                <Box className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14161b]">3D Campus Explorer</div>
                <div className="text-xs text-[#6e7480]">First-person walk, stairs, lifts &amp; cutaway</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#868c98]" />
          </Link>

          <Link
            href="/campus?tour=1"
            className="flex items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.05)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eceef4] text-[#14161b]">
                <Compass className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14161b]">Guided Campus Tour</div>
                <div className="text-xs text-[#6e7480]">7 verified landmarks across VPPCOE&amp;VA</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#868c98]" />
          </Link>

          <Link
            href="/scan"
            className="flex items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.05)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eceef4] text-[#14161b]">
                <QrCode className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14161b]">QR Location Scanner</div>
                <div className="text-xs text-[#6e7480]">Scan hallway &amp; lift touchpoints</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#868c98]" />
          </Link>

          <Link
            href="/brand-system"
            className="flex items-center justify-between rounded-[22px] border border-black/[0.05] bg-white px-4 py-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.06)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14161b] text-white">
                <Palette className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14161b]">Brand Identity &amp; Wayfinding System</div>
                <div className="text-xs text-[#6e7480]">Logos, sub-logos, S1–S8 signage templates &amp; collaterals</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#868c98]" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setAppState({ appEntered: false });
              router.push('/');
            }}
            className="flex w-full items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3.5 text-left shadow-[0_6px_22px_rgba(15,23,42,0.05)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eceef4] text-[#14161b]">
                <Sparkles className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14161b]">View Starter Welcome Screen</div>
                <div className="text-xs text-[#6e7480]">Replay animated VPPCOE&amp;VA entry screen</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#868c98]" />
          </button>

          <Link
            href="/admin"
            className="flex items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.05)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eceef4] text-[#14161b]">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14161b]">Campus QR &amp; Touchpoint Admin</div>
                <div className="text-xs text-[#6e7480]">Protected signage generator &amp; code management</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#868c98]" />
          </Link>
        </section>
      </div>
    </MobileAppShell>
  );
}
