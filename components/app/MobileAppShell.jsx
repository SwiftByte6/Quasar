'use client';

import { useEffect } from 'react';
import { hydrateSessionState, setAppState, useAppSelector } from '@/features/campus/systems/AppNavigationStore';

export default function MobileAppShell({ children, hideBottomNav = false }) {
  const prefs = useAppSelector((s) => s.prefs);

  useEffect(() => {
    hydrateSessionState();
  }, []);

  useEffect(() => {
    setAppState({ hideBottomNav });
    return () => {
      if (hideBottomNav) setAppState({ hideBottomNav: false });
    };
  }, [hideBottomNav]);

  return (
    <div
      className={`flex min-h-[100dvh] flex-col text-[#14161b] ${
        prefs.largerText ? 'text-[17px]' : ''
      } ${prefs.highContrast ? 'bg-white text-black' : ''}`}
    >
      <div className={`flex-1 ${hideBottomNav ? '' : 'pb-24 sm:pb-28'}`}>{children}</div>
    </div>
  );
}
