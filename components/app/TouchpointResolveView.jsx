'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Accessibility,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Mic,
  Navigation,
  Search,
} from 'lucide-react';
import { getTouchpointById } from '@/features/campus/services/touchpointService';
import { getBuildingInfo, getLocationById, searchLocations } from '@/features/campus/services/locationService';
import { getFloorLabel, getFloorShortLabel } from '@/features/campus/utils/coordinates';
import {
  calculateAndSetRoute,
  setStartingLocation,
} from '@/features/campus/systems/AppNavigationStore';
import MobileAppShell from '@/components/app/MobileAppShell';

export default function TouchpointResolveView({ touchpointId }) {
  const router = useRouter();
  const building = useMemo(() => getBuildingInfo(), []);
  const touchpoint = useMemo(() => getTouchpointById(touchpointId), [touchpointId]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!touchpoint || touchpoint.status === 'disabled') return;
    const startTarget = touchpoint.locationId || touchpoint.graphNodeId;
    setStartingLocation(startTarget, {
      source: 'qr',
      touchpointId: touchpoint.touchpointId,
      label: touchpoint.title,
      floorId: touchpoint.floorId,
    });
  }, [touchpoint]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(query, { limit: 10 });
  }, [query]);

  if (!touchpoint || touchpoint.status === 'disabled') {
    return (
      <MobileAppShell>
        <div className="mx-auto max-w-lg px-4 py-10 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-3 text-lg font-bold text-[#1c232d]">
            {touchpoint?.status === 'disabled' ? 'QR Touchpoint Disabled' : 'Touchpoint Not Found'}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Code <code className="font-mono">{touchpointId}</code> could not be verified.
          </p>
          <Link
            href="/scan"
            className="mt-5 inline-flex items-center rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-xs font-bold text-white"
          >
            Back to QR Scanner
          </Link>
        </div>
      </MobileAppShell>
    );
  }

  const startFromHere = (destLoc) => {
    const originId = touchpoint.locationId || touchpoint.graphNodeId;
    calculateAndSetRoute(destLoc.id, { fromId: originId, startLabel: touchpoint.title });
    router.push(`/navigate?to=${encodeURIComponent(destLoc.id)}`);
  };

  const linkedLocation = touchpoint.locationId ? getLocationById(touchpoint.locationId) : null;

  return (
    <MobileAppShell>
      <div className="mx-auto max-w-xl px-4 pb-8 pt-4 sm:px-6 sm:pt-6">
        <div className="rounded-[26px] border border-black/[0.04] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.07)]">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>Verified Campus QR Location</span>
          </div>

          <h1 className="mt-2 font-serif text-2xl font-bold text-[#14161b]">{touchpoint.title}</h1>
          <p className="mt-1 text-xs text-[#6e7480]">{touchpoint.physicalDescription}</p>

          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full bg-[#eceef4] px-3 py-1 font-semibold text-[#14161b]">
              {building.shortName} · Wing {touchpoint.wing}
            </span>
            <span className="rounded-full bg-[#14161b] px-3 py-1 font-semibold text-white">
              {getFloorLabel(touchpoint.floorId)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#eceef4] px-3 py-1 font-medium text-[#14161b]">
              <Accessibility className="h-3.5 w-3.5 text-[#2563eb]" />
              {touchpoint.accessible ? 'Step-Free Accessible' : 'Stair Access'}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/plans?floor=${encodeURIComponent(touchpoint.floorId)}${linkedLocation ? `&room=${encodeURIComponent(linkedLocation.id)}` : ''}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#eceef4] px-4 py-2 text-xs font-bold text-[#14161b] hover:bg-slate-200"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>View on Floor Plan</span>
            </Link>
            <Link
              href="/navigate?autovoice=1"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14161b] px-4 py-2 text-xs font-bold text-white hover:bg-black"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Speak Destination</span>
            </Link>
          </div>
        </div>

        {/* Choose Destination From This QR Point */}
        <section className="mt-4 rounded-[26px] border border-black/[0.04] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <h2 className="font-serif text-lg font-bold text-[#14161b]">Where do you want to go from here?</h2>
          <div className="mt-3 flex items-center gap-2 rounded-full border border-black/[0.06] bg-[#f4f5f9] px-4 py-2.5 focus-within:border-[#14161b] focus-within:bg-white">
            <Search className="h-4 w-4 text-[#14161b]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination room, lab, library..."
              className="w-full bg-transparent text-sm text-[#14161b] placeholder:text-[#868c98] focus:outline-none"
            />
          </div>

          {results.length > 0 && (
            <div className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-[20px] border border-black/[0.05]">
              {results.map((loc) => (
                <div key={loc.id} className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf1fb] text-xs font-bold text-[#14161b]">
                      {getFloorShortLabel(loc.floorId)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#14161b]">
                        {loc.roomNumber} · {loc.name}
                      </div>
                      <div className="truncate text-xs text-[#6e7480]">
                        {getFloorLabel(loc.floorId)} · Wing {loc.wing}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startFromHere(loc)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#14161b] px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Go</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </MobileAppShell>
  );
}
