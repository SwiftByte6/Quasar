'use client';

import Link from 'next/link';
import { ArrowRight, Box, Compass, Layers, Mic, QrCode } from 'lucide-react';
import { getBuildingInfo } from '@/features/campus/services/locationService';

export default function CampusWelcomeSplash({ onEnter, exiting = false }) {
  const building = getBuildingInfo();

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#e4edfc] via-[#f2f6fd] to-[#f6f7fb] px-5 pb-10 pt-8 transition-all duration-500 sm:px-8 ${
        exiting ? 'pointer-events-none scale-[0.985] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle Ambient Floating Gradient Orbs */}
      <div
        aria-hidden="true"
        className="animate-vpp-float pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#93c5fd]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-vpp-float pointer-events-none absolute -left-24 bottom-24 h-64 w-64 rounded-full bg-[#c4b5fd]/30 blur-3xl"
        style={{ animationDelay: '1.8s' }}
      />

      {/* Top Institutional Badge */}
      <header className="animate-vpp-fade-up relative z-10 mx-auto flex w-full max-w-md items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.05] bg-white/90 px-3 py-1.5 shadow-xs backdrop-blur-sm">
          <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
            <rect width="28" height="28" rx="8" fill="#14161b" />
            <path d="M7.5 20 V14 A6.5 6.5 0 0 1 20.5 14 V20" fill="none" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" />
            <circle cx="14" cy="14" r="2" fill="#60a5fa" />
          </svg>
          <span className="text-[11px] font-extrabold tracking-wide text-[#14161b]">
            {building.shortName} · SION, MUMBAI
          </span>
        </div>

        <span className="rounded-full bg-[#14161b] px-2.5 py-1 text-[10px] font-bold text-white">
          7 FLOORS
        </span>
      </header>

      {/* Center Hero Editorial Typography & Visual Preview */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-md flex-col items-start py-6">
        <div
          className="animate-vpp-fade-up inline-flex items-center gap-1.5 rounded-full bg-[#e6ecf9] px-3 py-1 text-[11px] font-bold text-[#14161b]"
          style={{ animationDelay: '60ms' }}
        >
          <Compass className="h-3.5 w-3.5 text-[#2563eb]" />
          <span>One Campus · One Wayfinding System</span>
        </div>

        <h1
          className="animate-vpp-fade-up mt-4 font-serif text-[36px] font-bold leading-[1.06] tracking-[-0.025em] text-[#14161b] sm:text-[42px]"
          style={{ animationDelay: '120ms' }}
        >
          A Campus That Speaks.
        </h1>

        <p
          className="animate-vpp-fade-up mt-3 text-[14px] leading-relaxed text-[#5c6370]"
          style={{ animationDelay: '180ms' }}
        >
          Find any of VPPCOE&amp;VA&rsquo;s 111 classrooms, laboratories, studios, and lifts with voice guidance, live 2D routes, QR anchors, and our 3D campus explorer.
        </p>

        {/* Compact Showcase Card */}
        <div
          className="animate-vpp-fade-up mt-6 w-full overflow-hidden rounded-[26px] border border-white bg-white/95 p-3 shadow-[0_14px_40px_rgba(15,23,42,0.09)]"
          style={{ animationDelay: '240ms' }}
        >
          <div className="relative h-36 w-full overflow-hidden rounded-[18px] bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/919bb1_30bd33b88b4240f4b44c881a67d4dc52~mv2.webp"
              alt="VPPCOE&VA Sion Campus"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  A-Wing · Connecting · B-Wing
                </div>
                <div className="text-sm font-bold text-white">
                  Smart Campus Navigator
                </div>
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#14161b]">
                8,934 m²
              </span>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[11px] font-semibold text-[#14161b]">
            <div className="flex items-center justify-center gap-1 rounded-full bg-[#f4f5f9] py-2">
              <Mic className="h-3.5 w-3.5 text-[#2563eb]" />
              <span>Voice Guide</span>
            </div>
            <div className="flex items-center justify-center gap-1 rounded-full bg-[#f4f5f9] py-2">
              <Layers className="h-3.5 w-3.5 text-[#6d28d9]" />
              <span>7 Plans</span>
            </div>
            <div className="flex items-center justify-center gap-1 rounded-full bg-[#f4f5f9] py-2">
              <Box className="h-3.5 w-3.5 text-[#0f766e]" />
              <span>3D Walk</span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Entry Actions */}
      <footer
        className="animate-vpp-fade-up relative z-10 mx-auto w-full max-w-md space-y-2.5"
        style={{ animationDelay: '300ms' }}
      >
        <button
          type="button"
          onClick={onEnter}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#14161b] px-6 text-sm font-bold text-white shadow-[0_12px_28px_rgba(20,22,27,0.22)] transition hover:bg-black active:scale-[0.98]"
        >
          <span>Enter Campus Navigator</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/scan"
            onClick={onEnter}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-black/[0.06] bg-white/90 text-xs font-bold text-[#14161b] shadow-xs hover:bg-white"
          >
            <QrCode className="h-3.5 w-3.5 text-[#2563eb]" />
            <span>Scan Campus QR</span>
          </Link>
          <Link
            href="/campus"
            onClick={onEnter}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-black/[0.06] bg-white/90 text-xs font-bold text-[#14161b] shadow-xs hover:bg-white"
          >
            <Box className="h-3.5 w-3.5 text-[#0f766e]" />
            <span>Explore 3D Twin</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
