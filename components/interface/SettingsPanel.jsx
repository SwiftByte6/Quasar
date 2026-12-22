'use client';

import { Eye, Monitor, Sliders, Volume2, X } from 'lucide-react';
import {
  GAME_STATES,
  getGameState,
  setGameState,
  updateSettings,
  useGameSelector,
} from '@/features/campus/systems/GameStore';
import { AudioManager } from '@/features/campus/systems/AudioManager';

export default function SettingsPanel() {
  const gameState = useGameSelector((s) => s.gameState);
  const settings = useGameSelector((s) => s.settings);

  if (gameState !== GAME_STATES.SETTINGS) return null;

  const close = () => {
    const prev = getGameState().previousGameState;
    setGameState({
      gameState: prev === GAME_STATES.WALK ? GAME_STATES.WALK : GAME_STATES.EXPLORE,
    });
  };

  const setAudio = (partial) => {
    updateSettings(partial);
    const next = { ...settings, ...partial };
    AudioManager.configure({ enabled: next.audioEnabled, volume: next.masterVolume });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-sky-400" />
            <h2 className="text-base font-bold text-white">Simulator Settings</h2>
          </div>
          <button
            onClick={close}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Graphics & Atmosphere */}
        <div className="mt-4 space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Monitor className="h-3.5 w-3.5 text-sky-400" />
              <span>Graphics Quality</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['low', 'medium', 'high'].map((q) => (
                <button
                  key={q}
                  onClick={() => updateSettings({ quality: q })}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition ${
                    settings.quality === q
                      ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Eye className="h-3.5 w-3.5 text-amber-400" />
              <span>Atmosphere &amp; Time of Day</span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {['daylight', 'overcast', 'evening', 'night'].map((atmo) => (
                <button
                  key={atmo}
                  onClick={() => updateSettings({ atmosphere: atmo })}
                  className={`rounded-xl border px-2 py-2 text-xs font-semibold capitalize transition ${
                    settings.atmosphere === atmo
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {atmo}
                </button>
              ))}
            </div>
          </div>

          {/* Player Camera & Controls */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span>Mouse Look Sensitivity</span>
              <span className="font-mono text-sky-300">{settings.mouseSensitivity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="2.2"
              step="0.1"
              value={settings.mouseSensitivity}
              onChange={(e) => updateSettings({ mouseSensitivity: Number(e.target.value) })}
              className="w-full accent-sky-500"
            />

            <div className="flex items-center justify-between text-xs">
              <span>Walk Speed</span>
              <span className="font-mono text-sky-300">{settings.walkSpeed.toFixed(1)} m/s</span>
            </div>
            <input
              type="range"
              min="2.8"
              max="7.0"
              step="0.2"
              value={settings.walkSpeed}
              onChange={(e) => updateSettings({ walkSpeed: Number(e.target.value) })}
              className="w-full accent-sky-500"
            />

            <div className="flex items-center justify-between text-xs">
              <span>First-Person Field of View (FOV)</span>
              <span className="font-mono text-sky-300">{settings.fov}°</span>
            </div>
            <input
              type="range"
              min="45"
              max="80"
              step="1"
              value={settings.fov}
              onChange={(e) => updateSettings({ fov: Number(e.target.value) })}
              className="w-full accent-sky-500"
            />
          </div>

          {/* Accessibility & Motion */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs">
            <label className="flex cursor-pointer items-center justify-between">
              <span>Subtle Walking Head-Bob</span>
              <input
                type="checkbox"
                checked={settings.headBob}
                onChange={(e) => updateSettings({ headBob: e.target.checked })}
                className="h-4 w-4 accent-sky-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between">
              <span>Reduced Motion (Instant Camera &amp; Lift Transitions)</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                className="h-4 w-4 accent-sky-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between">
              <span>High-Contrast HUD</span>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={(e) => updateSettings({ highContrast: e.target.checked })}
                className="h-4 w-4 accent-sky-500"
              />
            </label>
          </div>

          {/* Audio */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold">
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>UI &amp; Footstep Audio</span>
              </span>
              <input
                type="checkbox"
                checked={settings.audioEnabled}
                onChange={(e) => setAudio({ audioEnabled: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
            {settings.audioEnabled && (
              <div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Master Volume</span>
                  <span>{Math.round(settings.masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.masterVolume}
                  onChange={(e) => setAudio({ masterVolume: Number(e.target.value) })}
                  className="mt-1 w-full accent-emerald-500"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={close}
            className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-bold text-white transition hover:bg-sky-400"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
