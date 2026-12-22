import Link from 'next/link';
import { WifiOff } from 'lucide-react';

export const metadata = {
  title: 'Offline · VPPCOE&VA Smart Campus Navigator',
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <div className="max-w-sm rounded-[28px] border border-black/[0.05] bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.09)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eceef4] text-[#14161b]">
          <WifiOff className="h-5 w-5" />
        </div>
        <h1 className="mt-3 font-serif text-2xl font-bold text-[#14161b]">
          You&rsquo;re Offline
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#6e7480]">
          Live audio speech requires an internet connection, but cached campus maps, plans, and previously visited rooms remain available.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#14161b] px-5 text-xs font-bold text-white hover:bg-black"
        >
          Return to Campus Home
        </Link>
      </div>
    </div>
  );
}
