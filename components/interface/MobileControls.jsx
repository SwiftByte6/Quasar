'use client';

import { useRef, useState } from 'react';
import { Hand, Zap } from 'lucide-react';
import { InputManager } from '@/features/campus/systems/InputManager';
import { useGameSelector } from '@/features/campus/systems/GameStore';

/**
 * Touch controls for mobile / tablet exploration:
 * left virtual thumbstick, right touch-look pad, sprint toggle, and contextual interact button.
 */
export default function MobileControls({ onInteract }) {
  const cameraMode = useGameSelector((s) => s.cameraMode);
  const viewMode = useGameSelector((s) => s.viewMode);
  const interaction = useGameSelector((s) => s.interactionTarget);

  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [sprint, setSprint] = useState(false);
  const stickRef = useRef(null);
  const lookTouchRef = useRef(null);

  if (viewMode !== '3d' || cameraMode !== 'fp') return null;

  const updateStick = (clientX, clientY) => {
    const rect = stickRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    // +Y on screen is backward (-forward)
    InputManager.setTouchMove(dx / maxR, -dy / maxR, sprint);
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    InputManager.setTouchMove(0, 0, sprint);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 md:hidden">
      {/* Virtual Left Joystick */}
      <div
        ref={stickRef}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updateStick(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
        className="pointer-events-auto absolute bottom-20 left-5 flex h-28 w-28 touch-none items-center justify-center rounded-full border border-white/20 bg-slate-950/55 backdrop-blur-md"
      >
        <div
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          className="h-11 w-11 rounded-full border border-white/40 bg-sky-500/80 shadow-lg"
        />
      </div>

      {/* Right Touch-Look Pad */}
      <div
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) lookTouchRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (!t || !lookTouchRef.current) return;
          const dx = t.clientX - lookTouchRef.current.x;
          const dy = t.clientY - lookTouchRef.current.y;
          lookTouchRef.current = { x: t.clientX, y: t.clientY };
          InputManager.addTouchLookDelta(dx * 1.8, dy * 1.8);
        }}
        onTouchEnd={() => {
          lookTouchRef.current = null;
        }}
        className="pointer-events-auto absolute bottom-20 right-4 h-36 w-36 touch-none rounded-2xl border border-white/10 bg-white/[0.03]"
        aria-label="Touch look pad"
      >
        <span className="pointer-events-none absolute bottom-2 right-2.5 text-[10px] font-medium text-white/40">
          Look
        </span>
      </div>

      {/* Sprint & Contextual Interact Buttons */}
      <div className="pointer-events-auto absolute bottom-24 right-44 flex flex-col gap-2">
        <button
          onClick={() => {
            const next = !sprint;
            setSprint(next);
            InputManager.setTouchMove(knob.x / 40, -knob.y / 40, next);
          }}
          className={`flex h-11 w-11 items-center justify-center rounded-full border shadow-lg backdrop-blur ${
            sprint
              ? 'border-amber-300 bg-amber-500 text-slate-950'
              : 'border-white/20 bg-slate-950/75 text-slate-200'
          }`}
          aria-label="Toggle sprint"
        >
          <Zap className="h-4 w-4" />
        </button>

        {interaction && (
          <button
            onClick={() => onInteract?.(interaction)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-sky-300 bg-sky-500 text-white shadow-xl"
            aria-label="Interact"
          >
            <Hand className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
