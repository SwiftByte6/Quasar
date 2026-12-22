import { NextResponse } from 'next/server';
import { getTouchpointById } from '@/features/campus/services/touchpointService';
import { getBuildingInfo, getLocationById } from '@/features/campus/services/locationService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';

export async function GET(_request, { params }) {
  const { id } = await params;
  const tp = getTouchpointById(id);

  if (!tp) {
    return NextResponse.json({ ok: false, error: 'Touchpoint not found.' }, { status: 404 });
  }
  if (tp.status === 'disabled') {
    return NextResponse.json({ ok: false, error: 'This QR touchpoint is currently disabled by campus administration.' }, { status: 410 });
  }

  const building = getBuildingInfo();
  const location = tp.locationId ? getLocationById(tp.locationId) : null;

  return NextResponse.json({
    ok: true,
    touchpoint: tp,
    building: { id: building.id, name: building.name, shortName: building.shortName },
    floorLabel: getFloorLabel(tp.floorId),
    location,
  });
}
