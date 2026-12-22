'use client';

import { useState } from 'react';
import { Bot, MapPin, Navigation, Send, X } from 'lucide-react';
import { answerCampusQuery } from '@/features/campus/services/assistantService';
import { setGameState, useGameSelector } from '@/features/campus/systems/GameStore';
import { getFloorShortLabel } from '@/features/campus/utils/coordinates';

const QUICK_PROMPTS = [
  'Where is the Library?',
  'How do I reach Seminar Hall 216?',
  'Where is the Canteen?',
  'Where is the nearest lift?',
];

export default function CampusAssistant({ onFocusLocation, onNavigateTo }) {
  const open = useGameSelector((s) => s.showAssistant);
  const startLocationId = useGameSelector((s) => s.startLocationId);
  const accessibleOnly = useGameSelector((s) => s.accessibleOnly);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Ask about any room, lab, facility, lift, or walking route at VPPCOE&VA. All answers come strictly from the verified campus directory.',
      matches: [],
    },
  ]);

  if (!open) return null;

  const submitQuery = (q) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const res = answerCampusQuery(trimmed, { startLocationId, accessibleOnly });
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: res.answer, matches: res.matches || [], primaryLocation: res.primaryLocation },
    ]);
    if (res.route && res.primaryLocation) {
      onNavigateTo?.(res.primaryLocation);
    }
    setInput('');
  };

  return (
    <div className="fixed bottom-4 right-3 z-30 flex h-[28rem] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/92 text-slate-100 shadow-2xl backdrop-blur-xl sm:right-4">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">Campus Assistant</span>
        </div>
        <button
          onClick={() => setGameState({ showAssistant: false })}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Close assistant"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            onClick={() => submitQuery(qp)}
            className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[90%] rounded-xl px-3 py-2 leading-relaxed ${
                m.role === 'user'
                  ? 'bg-sky-500 text-white'
                  : 'border border-white/10 bg-white/5 text-slate-200'
              }`}
            >
              {m.text}
            </div>
            {m.matches?.length > 0 && (
              <div className="mt-1.5 flex w-full flex-col gap-1">
                {m.matches.slice(0, 3).map((loc) => (
                  <div
                    key={loc.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900/90 px-2.5 py-1.5"
                  >
                    <span className="truncate text-[11px] text-slate-200">
                      <strong className="text-sky-300">{getFloorShortLabel(loc.floorId)}</strong> · {loc.roomNumber} {loc.name}
                    </span>
                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => onFocusLocation?.(loc)}
                        className="rounded bg-white/10 p-1 text-slate-200 hover:bg-white/20"
                        title="Focus"
                      >
                        <MapPin className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => onNavigateTo?.(loc)}
                        className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                      >
                        <Navigation className="inline h-2.5 w-2.5 mr-0.5" />
                        Go
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuery(input);
        }}
        className="flex items-center gap-2 border-t border-white/10 p-2.5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a room, lab, or route..."
          className="flex-1 rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-sky-500 p-2 text-white transition hover:bg-sky-400"
          aria-label="Send"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
