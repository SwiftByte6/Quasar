'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Home, Layers, Map as MapIcon, MoreHorizontal } from 'lucide-react';
import { hydrateSessionState, setAppState, useAppSelector } from '@/features/campus/systems/AppNavigationStore';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/navigate', label: 'Guide', icon: Compass },
  { href: '/map', label: 'Map', icon: MapIcon },
  { href: '/plans', label: 'Plans', icon: Layers },
  { href: '/more', label: 'More', icon: MoreHorizontal },
];

export default function FloatingBottomNav() {
  const pathname = usePathname();
  const navActive = useAppSelector((s) => s.navActive);
  const hideBottomNav = useAppSelector((s) => s.hideBottomNav);
  const reducedMotion = useAppSelector((s) => s.prefs.reducedMotion);

  useEffect(() => {
    hydrateSessionState();
  }, []);

  if (!pathname || pathname.startsWith('/campus') || pathname.startsWith('/admin') || hideBottomNav) {
    return null;
  }

  const activeIndex = NAV_ITEMS.findIndex((item) =>
    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
  );
  const hasActive = activeIndex >= 0;

  return (
    <nav
      aria-label="Primary campus navigation"
      className="pointer-events-none fixed bottom-0 left-0 right-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-full border border-black/[0.05] bg-white/95 p-1.5 shadow-[0_12px_36px_rgba(15,23,42,0.14)] backdrop-blur-md">
        <div className="relative grid grid-cols-5 items-center">
          {/* Smooth Sliding Active Pill Indicator */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-0 top-0 w-1/5 rounded-full bg-[#14161b] shadow-sm ${
              reducedMotion ? '' : 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
            } ${hasActive ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            style={{
              transform: `translateX(${Math.max(0, activeIndex) * 100}%)`,
            }}
          />

          {NAV_ITEMS.map((item, idx) => {
            const active = idx === activeIndex;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (item.href === '/') setAppState({ appEntered: true });
                }}
                className={`relative z-10 flex min-h-[46px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-semibold ${
                  reducedMotion ? '' : 'transition-colors duration-200'
                } ${
                  active
                    ? 'text-white'
                    : 'text-[#6e7480] hover:text-[#14161b]'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] ${
                    reducedMotion ? '' : 'transition-transform duration-300'
                  } ${active ? 'scale-105' : 'scale-100'}`}
                  strokeWidth={active ? 2.25 : 1.75}
                />
                <span className="leading-none">{item.label}</span>
                {item.href === '/navigate' && navActive && !active && (
                  <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-[#2563eb] ring-2 ring-white" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
