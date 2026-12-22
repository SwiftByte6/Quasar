'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Accessibility,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Building2,
  Car,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  Flame,
  Footprints,
  HeartPulse,
  Layers,
  MapPin,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
  Target,
  Utensils,
} from 'lucide-react';
import { getAllFloors, searchLocations } from '@/features/campus/services/locationService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import {
  BRAND_COLORS,
  BRAND_IDENTITY,
  COLLATERAL_TEMPLATES,
  DIRECTIONAL_ARROWS,
  PICTOGRAM_SET,
  ROLLOUT_STRATEGY,
  SIGNAGE_FAMILY,
  SUB_LOGO_FAMILY,
  TYPOGRAPHY_SCALE,
  WING_ZONES,
} from '@/features/campus/data/brandWayfindingSystem';
import {
  buildCollateralSvg,
  buildPrimaryLogoSvg,
  buildSignageTemplateSvg,
  buildSubLogoSvg,
  triggerSvgDownload,
} from '@/features/campus/utils/signageSvg';
import MobileAppShell from '@/components/app/MobileAppShell';

const TABS = [
  { id: 'brand', label: 'Brand & Collaterals' },
  { id: 'signage', label: 'Signage Family (S1–S8)' },
  { id: 'icons', label: 'Icons & Colors' },
  { id: 'hcd', label: 'Research & Strategy' },
];

function svgUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function PictogramIcon({ id }) {
  const cls = 'h-5 w-5 text-[#1d4ed8]';
  switch (id) {
    case 'entrance': return <Building2 className={cls} />;
    case 'lift': return <ArrowUp className="h-5 w-5 text-[#0284c7]" />;
    case 'stair': return <Footprints className="h-5 w-5 text-amber-600" />;
    case 'accessible': return <Accessibility className="h-5 w-5 text-[#0284c7]" />;
    case 'library': return <BookOpen className="h-5 w-5 text-[#0284c7]" />;
    case 'lab': return <Cpu className="h-5 w-5 text-[#0f766e]" />;
    case 'studio': return <Palette className="h-5 w-5 text-[#6d28d9]" />;
    case 'canteen': return <Utensils className="h-5 w-5 text-[#15803d]" />;
    case 'firstaid': return <HeartPulse className="h-5 w-5 text-rose-600" />;
    case 'emergency': return <Flame className="h-5 w-5 text-rose-600" />;
    case 'parking': return <Car className="h-5 w-5 text-slate-700" />;
    case 'qr': return <QrCode className={cls} />;
    default: return <MapPin className={cls} />;
  }
}

export default function BrandSystemView() {
  const floors = useMemo(() => getAllFloors(), []);
  const allRooms = useMemo(() => searchLocations('', { limit: 200 }).filter((l) => !l.isVirtual), []);

  const [activeTab, setActiveTab] = useState('brand');
  const [logoVariant, setLogoVariant] = useState('light');
  const [selectedSignId, setSelectedSignId] = useState('S4');
  const [selectedRoomId, setSelectedRoomId] = useState('room-113');
  const [selectedFloorId, setSelectedFloorId] = useState('floor-1');
  const [selectedCollateralId, setSelectedCollateralId] = useState('visiting-card');

  const selectedSign = useMemo(
    () => SIGNAGE_FAMILY.find((s) => s.id === selectedSignId) || SIGNAGE_FAMILY[0],
    [selectedSignId]
  );
  const selectedRoom = useMemo(
    () => allRooms.find((r) => r.id === selectedRoomId) || allRooms[0],
    [allRooms, selectedRoomId]
  );
  const selectedFloor = useMemo(
    () => floors.find((f) => f.id === selectedFloorId) || floors[0],
    [floors, selectedFloorId]
  );
  const floorRooms = useMemo(
    () => allRooms.filter((r) => r.floorId === selectedFloor?.id),
    [allRooms, selectedFloor]
  );

  const primaryLogoSvg = useMemo(
    () => buildPrimaryLogoSvg({ variant: logoVariant }),
    [logoVariant]
  );
  const signSvg = useMemo(
    () =>
      buildSignageTemplateSvg(selectedSignId, {
        room: selectedRoom,
        floor: selectedFloor,
        floorRooms,
      }),
    [selectedSignId, selectedRoom, selectedFloor, floorRooms]
  );
  const collateralSvg = useMemo(
    () => buildCollateralSvg(selectedCollateralId),
    [selectedCollateralId]
  );

  return (
    <MobileAppShell>
      <div className="mx-auto max-w-4xl px-4 pb-10 pt-4 sm:px-6 sm:pt-6">
        {/* Top Institutional Header */}
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link
              href="/more"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#14161b] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to More &amp; Tools</span>
            </Link>
            <div className="mt-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
              {BRAND_IDENTITY.shortName} · Unified Design System
            </div>
            <h1 className="font-serif text-[25px] font-bold leading-tight tracking-[-0.02em] text-[#14161b] sm:text-3xl">
              Brand Identity &amp; Wayfinding
            </h1>
            <p className="mt-1 text-xs text-[#6e7480]">
              {BRAND_IDENTITY.tagline} Grounded in {allRooms.length} verified rooms &amp; 7 AICTE floors.
            </p>
          </div>

          <Link
            href="/navigate"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#14161b] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-black"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Try Digital Guide</span>
          </Link>
        </header>

        {/* Scrollable Section Tabs */}
        <nav aria-label="Design system sections" className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                activeTab === t.id
                  ? 'border-[#14161b] bg-[#14161b] text-white shadow-xs'
                  : 'border-black/[0.06] bg-white text-[#14161b] hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* TAB 1: BRAND ARCHITECTURE, SUB-LOGOS & COLLATERALS */}
        {activeTab === 'brand' && (
          <div className="mt-4 space-y-5">
            {/* Primary Institutional Logo */}
            <section className="rounded-[24px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
                    01 · Primary Institutional Mark
                  </span>
                  <h2 className="font-serif text-lg font-bold text-[#14161b]">
                    VPPCOE&amp;VA Arch Emblem &amp; Lockup
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLogoVariant((v) => (v === 'light' ? 'dark' : 'light'))}
                    className="rounded-full bg-[#eceef4] px-3 py-1.5 text-xs font-bold text-[#14161b] hover:bg-slate-200"
                  >
                    {logoVariant === 'light' ? 'Dark Surface' : 'Light Surface'}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerSvgDownload(primaryLogoSvg, `vppcoe-logo-${logoVariant}.svg`)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#14161b] px-3 py-1.5 text-xs font-bold text-white hover:bg-black"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>SVG</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 overflow-hidden rounded-[20px] border border-black/[0.05] bg-[#f4f3ee] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={svgUri(primaryLogoSvg)}
                  alt="VPPCOE&VA Primary Brand Lockup"
                  className="mx-auto max-h-32 w-full max-w-md object-contain"
                />
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <strong className="text-[#1c232d]">Clearspace:</strong> {BRAND_IDENTITY.clearspaceRule}
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <strong className="text-[#1c232d]">Minimum Digital:</strong> {BRAND_IDENTITY.minDigitalWidth}
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <strong className="text-[#1c232d]">Minimum Print:</strong> {BRAND_IDENTITY.minPrintWidth}
                </div>
              </div>
            </section>

            {/* Department Sub-Logo Family */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                02 · Sub-Logo Symbol Family (6 Campus Divisions)
              </span>
              <h2 className="text-base font-bold text-[#1c232d]">
                Unified Arch Geometry Across Engineering, Arts &amp; Facilities
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SUB_LOGO_FAMILY.map((sub) => {
                  const subSvg = buildSubLogoSvg(sub);
                  return (
                    <div
                      key={sub.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#fafaf8] p-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={svgUri(subSvg)}
                        alt={`${sub.name} sub-logo`}
                        className="w-full rounded-lg border border-slate-200/80 bg-white"
                      />
                      <p className="mt-2 text-xs text-slate-600">{sub.scope}</p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-500">{sub.rationale}</span>
                        <button
                          type="button"
                          onClick={() => triggerSvgDownload(subSvg, `vpp-${sub.shortCode.toLowerCase()}-sublogo.svg`)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Download className="h-3 w-3" />
                          <span>SVG</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Brand Collaterals */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                    03 · Brand Collaterals
                  </span>
                  <h2 className="text-base font-bold text-[#1c232d]">
                    Stationery, Visiting Cards, Event Posters &amp; Visitor Merch
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => triggerSvgDownload(collateralSvg, `vppcoe-${selectedCollateralId}.svg`)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1e40af]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download SVG</span>
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {COLLATERAL_TEMPLATES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCollateralId(c.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      selectedCollateralId === c.id
                        ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {c.title.split(' ').slice(0, 3).join(' ')}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
                <div className="flex justify-center rounded-xl border border-slate-200 bg-[#f7f7f4] p-4 sm:col-span-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={svgUri(collateralSvg)}
                    alt="Brand collateral template"
                    className="max-h-72 w-auto rounded-lg shadow-sm"
                  />
                </div>
                <div className="space-y-2 text-xs text-slate-600 sm:col-span-2">
                  {COLLATERAL_TEMPLATES.map((c) => (
                    <div
                      key={c.id}
                      className={`rounded-xl border p-2.5 ${
                        selectedCollateralId === c.id
                          ? 'border-[#1d4ed8] bg-[#eff6ff]/60'
                          : 'border-slate-100 bg-slate-50'
                      }`}
                    >
                      <div className="font-bold text-[#1c232d]">{c.title}</div>
                      <div className="mt-0.5 text-[11px]">{c.specs}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: SIGNAGE FAMILY (S1–S8) */}
        {activeTab === 'signage' && (
          <div className="mt-4 space-y-4">
            <section className="rounded-[24px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
                    Hierarchical Wayfinding Family (S1–S8)
                  </span>
                  <h2 className="font-serif text-lg font-bold text-[#14161b]">{selectedSign.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => triggerSvgDownload(signSvg, `vppcoe-${selectedSign.id.toLowerCase()}.svg`)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#14161b] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-black"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download SVG</span>
                </button>
              </div>

              {/* Template Selector Strip */}
              <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {SIGNAGE_FAMILY.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSignId(s.id)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      selectedSignId === s.id
                        ? 'bg-[#14161b] text-white'
                        : 'bg-[#eceef4] text-[#14161b] hover:bg-slate-200'
                    }`}
                  >
                    {s.code}
                  </button>
                ))}
              </div>

              {/* Live Data Selectors for S4 Room Plaque or S5 Floor Directory */}
              {selectedSignId === 'S4' && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                  <label htmlFor="sign-room-select" className="font-semibold text-slate-700">
                    Bind Live Room (111 verified):
                  </label>
                  <select
                    id="sign-room-select"
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#1c232d]"
                  >
                    {allRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.roomNumber} · {r.name} ({getFloorLabel(r.floorId)}, Wing {r.wing})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedSignId === 'S5' && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                  <span className="font-semibold text-slate-700">Select Verified Floor:</span>
                  <div className="flex flex-wrap gap-1">
                    {floors.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedFloorId(f.id)}
                        className={`rounded-md px-2 py-1 text-[11px] font-bold ${
                          selectedFloorId === f.id
                            ? 'bg-[#1d4ed8] text-white'
                            : 'border border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {f.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sign Preview Board */}
              <div className="mt-3 flex justify-center rounded-xl border border-slate-200 bg-[#f7f7f4] p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={svgUri(signSvg)}
                  alt={`${selectedSign.code} signage mockup`}
                  className="max-h-64 w-full max-w-lg rounded-lg shadow-sm"
                />
              </div>

              {/* Fabrication & Placement Details */}
              <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-bold text-[#1c232d]">Campus Placement</div>
                  <div className="mt-0.5 text-slate-600">{selectedSign.placement}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-bold text-[#1c232d]">Material &amp; Fabrication Spec</div>
                  <div className="mt-0.5 text-slate-600">
                    {selectedSign.dimensions} · {selectedSign.material}
                  </div>
                </div>
              </div>
              <div className="mt-2 rounded-xl border border-[#1d4ed8]/20 bg-[#eff6ff]/60 p-2.5 text-xs text-slate-700">
                <strong className="text-[#1d4ed8]">User Need Addressed:</strong> {selectedSign.audienceNeed}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: COLORS, TYPOGRAPHY, PICTOGRAMS & ARROWS */}
        {activeTab === 'icons' && (
          <div className="mt-4 space-y-5">
            {/* Color System */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                Semantic Palette &amp; Wing Color Coding
              </span>
              <h2 className="text-base font-bold text-[#1c232d]">Unified Brand &amp; Wayfinding Colours</h2>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {WING_ZONES.map((z) => (
                  <div
                    key={z.wing}
                    className="rounded-xl border p-3"
                    style={{ borderColor: z.color, backgroundColor: z.bgLight }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#1c232d]">{z.name}</span>
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: z.color }} />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-700">{z.verifiedScope}</p>
                    <div className="mt-1.5 text-[10px] font-semibold text-slate-600">{z.signageBand}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BRAND_COLORS.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 p-2.5">
                    <div className="h-9 w-full rounded-lg border border-black/5" style={{ backgroundColor: c.hex }} />
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold text-[#1c232d]">{c.name}</span>
                      <code className="font-mono text-[10px] text-slate-500">{c.hex}</code>
                    </div>
                    <p className="mt-1 text-[10px] leading-snug text-slate-600">{c.role}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Typography Hierarchy */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                Typography Hierarchy
              </span>
              <h2 className="text-base font-bold text-[#1c232d]">Viewing-Distance Type Scale</h2>
              <div className="mt-3 space-y-2">
                {TYPOGRAPHY_SCALE.map((t) => (
                  <div key={t.level} className="rounded-xl border border-slate-200 bg-[#fafaf8] p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <strong className="text-[#1c232d]">{t.level}</strong>
                      <span className="font-mono text-[11px] text-[#1d4ed8]">{t.physicalSpec}</span>
                    </div>
                    <div className="mt-1 text-slate-600">{t.font} · Digital: {t.digitalSpec}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">Applications: {t.useCase}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Pictograms & Directional Arrows */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                Visual Literacy
              </span>
              <h2 className="text-base font-bold text-[#1c232d]">Campus Pictograms &amp; Directional Arrow Family</h2>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PICTOGRAM_SET.map((p) => (
                  <div key={p.id} className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff]">
                      <PictogramIcon id={p.id} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1c232d]">{p.label}</div>
                      <div className="text-[10px] leading-snug text-slate-500">{p.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DIRECTIONAL_ARROWS.map((a) => (
                  <div key={a.id} className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1c232d] text-white">
                      {a.isTarget ? (
                        <Target className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <ArrowUp
                          className="h-4 w-4"
                          style={{ transform: `rotate(${a.angle}deg)` }}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#1c232d]">{a.label}</div>
                      <div className="truncate font-mono text-[10px] text-slate-500">{a.digitalMap}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: RESEARCH, PERSONAS, HMW & ROLLOUT STRATEGY */}
        {activeTab === 'hcd' && (
          <div className="mt-4 space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1d4ed8]">
                <Sparkles className="h-4 w-4" />
                <span>How Might We…? Statement</span>
              </div>
              <p className="mt-2 rounded-xl border border-[#1d4ed8]/20 bg-[#eff6ff]/70 p-3.5 text-sm font-bold leading-relaxed text-[#1c232d]">
                &ldquo;How might we unify VPPCOE&amp;VA&rsquo;s Engineering and Visual Arts identity, architectural circulation across A/B/Connecting Wings, and step-free digital guidance into one recognizable wayfinding ecosystem so first-time visitors, parents, students, and guests navigate independently without relying on verbal directions?&rdquo;
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="font-bold text-[#1c232d]">Primary Audiences</div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                    <li><strong>Freshers &amp; Students:</strong> Finding 27 labs, classrooms, workshops, and exam cell fast between lectures.</li>
                    <li><strong>Faculty &amp; Staff:</strong> Consistent department identity, visiting cards, and inter-wing room clarity.</li>
                    <li><strong>Accessibility Needs:</strong> Reliable step-free paths connecting B-Wing ramp and the 2 central lifts.</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="font-bold text-[#1c232d]">Secondary Audiences</div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                    <li><strong>Parents &amp; Admissions:</strong> Clear gate-to-Reception 016 / Admission 012 / Accounts 014 guidance.</li>
                    <li><strong>Hackathon &amp; Industry Guests:</strong> Instant QR arrival routes to Seminar Hall 216 &amp; Placement 215.</li>
                    <li><strong>Alumni &amp; Visitors:</strong> Outdoor campus orientation across Turf Arena &amp; Saraswati Temple lawn.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 3-Phase Rollout Strategy */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1d4ed8]">
                <ShieldCheck className="h-4 w-4" />
                <span>Progressive Implementation Strategy</span>
              </div>
              <h2 className="mt-0.5 text-base font-bold text-[#1c232d]">
                3-Phase Phased Campus Rollout
              </h2>

              <div className="mt-3 space-y-3">
                {ROLLOUT_STRATEGY.map((st) => (
                  <div key={st.phase} className="rounded-xl border border-slate-200 bg-[#fafaf8] p-3 text-xs">
                    <div className="font-extrabold text-[#1d4ed8]">{st.phase}</div>
                    <div className="mt-0.5 font-bold text-[#1c232d]">{st.focus}</div>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                      {st.actions.map((act) => (
                        <li key={act}>{act}</li>
                      ))}
                    </ul>
                    <div className="mt-2 font-semibold text-emerald-700">{st.estimatedEffort}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Connected Ecosystem Cross-Links */}
            <section className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Link
                href="/plans"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-bold text-[#1c232d] hover:border-[#1d4ed8]/40"
              >
                <span className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#1d4ed8]" />
                  All 7 Floor Plans
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link
                href="/admin"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-bold text-[#1c232d] hover:border-[#1d4ed8]/40"
              >
                <span className="flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-[#1d4ed8]" />
                  QR Plaque Generator
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link
                href="/campus"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-bold text-[#1c232d] hover:border-[#1d4ed8]/40"
              >
                <span className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#1d4ed8]" />
                  3D Campus Twin
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </section>
          </div>
        )}
      </div>
    </MobileAppShell>
  );
}
