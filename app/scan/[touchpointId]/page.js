import { Suspense } from 'react';
import TouchpointResolveView from '@/components/app/TouchpointResolveView';

async function TouchpointLoader({ params }) {
  const { touchpointId } = await params;
  return <TouchpointResolveView touchpointId={touchpointId} />;
}

export default function ScanTouchpointPage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f7f4] p-6 text-sm text-slate-600">Verifying touchpoint…</div>}>
      <TouchpointLoader params={params} />
    </Suspense>
  );
}
