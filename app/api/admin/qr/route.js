import { NextResponse } from 'next/server';
import { getAllTouchpoints, setTouchpointStatus } from '@/features/campus/services/touchpointService';

function isAuthorized(request) {
  const expected = process.env.ADMIN_PASSCODE || 'vppcoe-admin';
  const provided = request.headers.get('x-admin-passcode') || '';
  return provided === expected;
}

export async function GET(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const includeAll = request.nextUrl.searchParams.get('all') === '1';
  return NextResponse.json({
    ok: true,
    touchpoints: getAllTouchpoints({ includeAllRooms: includeAll }),
  });
}

export async function POST(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { touchpointId, status } = await request.json();
    const updated = setTouchpointStatus(touchpointId, status);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Invalid status or touchpoint.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true, touchpointId, status });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }
}
