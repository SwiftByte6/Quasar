'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';

const initialPwaState = {
  isOnline: true,
  isStandalone: false,
  isIOS: false,
  canPromptInstall: false,
  swRegistered: false,
};

let pwaState = { ...initialPwaState };
let deferredInstallEvent = null;
const pwaListeners = new Set();

function updatePwaState(patch) {
  pwaState = { ...pwaState, ...patch };
  pwaListeners.forEach((cb) => cb());
}

export function usePwaState() {
  return useSyncExternalStore(
    (cb) => {
      pwaListeners.add(cb);
      return () => pwaListeners.delete(cb);
    },
    () => pwaState,
    () => initialPwaState
  );
}

export async function triggerPwaInstall() {
  if (!deferredInstallEvent) return 'unavailable';
  deferredInstallEvent.prompt();
  const choice = await deferredInstallEvent.userChoice;
  deferredInstallEvent = null;
  updatePwaState({ canPromptInstall: false });
  return choice?.outcome || 'dismissed';
}

export default function PwaClientController() {
  const { isOnline } = usePwaState();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean(window.navigator.standalone);
    const ios =
      /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !window.MSStream;

    updatePwaState({
      isOnline: window.navigator.onLine,
      isStandalone: standalone,
      isIOS: ios,
    });

    if ('serviceWorker' in window.navigator) {
      window.navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .then(() => updatePwaState({ swRegistered: true }))
        .catch(() => {
          // Service worker registration skipped if unsupported
        });
    }

    const onOnline = () => updatePwaState({ isOnline: true });
    const onOffline = () => updatePwaState({ isOnline: false });
    const onBeforeInstall = (e) => {
      e.preventDefault();
      deferredInstallEvent = e;
      updatePwaState({ canPromptInstall: true });
    };
    const onInstalled = () => {
      deferredInstallEvent = null;
      updatePwaState({ isStandalone: true, canPromptInstall: false });
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed left-3 right-3 top-2 z-50 flex justify-center"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#14161b] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-lg">
        <WifiOff className="h-3.5 w-3.5 text-amber-300" />
        <span>Offline mode · Cached maps &amp; plans active</span>
      </div>
    </div>
  );
}
