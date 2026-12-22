'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import UberRouteMap from '@/components/app/UberRouteMap';
import {
  Accessibility,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Footprints,
  Layers,
  Map as MapIcon,
  MapPin,
  Mic,
  MicOff,
  PhoneOff,
  QrCode,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getLocationById, searchLocations } from '@/features/campus/services/locationService';
import { getTouchpointsAlongRoute } from '@/features/campus/services/touchpointService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import {
  advanceNavigationStep,
  calculateAndSetRoute,
  getAppState,
  setAppState,
  setStartingLocation,
  stopActiveNavigation,
  updateAppPrefs,
  useAppSelector,
} from '@/features/campus/systems/AppNavigationStore';
import MobileAppShell from '@/components/app/MobileAppShell';

const VOICE_STATES = {
  IDLE: 'Idle',
  LISTENING: 'Listening',
  PROCESSING: 'Processing',
  SPEAKING: 'Speaking',
  NAV_ACTIVE: 'Navigation active',
  RECONNECTING: 'Reconnecting',
  PERMISSION_DENIED: 'Permission denied',
  ERROR: 'Error',
};

function pickSupportedAudioMimeType() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function getExtensionFromMime(mimeType = '') {
  const lower = String(mimeType).toLowerCase();
  if (lower.includes('mp4')) return 'mp4';
  if (lower.includes('ogg')) return 'ogg';
  if (lower.includes('wav')) return 'wav';
  return 'webm';
}

function GuidedNavigateInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const route = useAppSelector((s) => s.route);
  const startLocationId = useAppSelector((s) => s.startLocationId);
  const startLabel = useAppSelector((s) => s.startLabel);
  const startFloorId = useAppSelector((s) => s.startFloorId);
  const startVerified = useAppSelector((s) => s.startVerified);
  const destinationLocationId = useAppSelector((s) => s.destinationLocationId);
  const activeStepIndex = useAppSelector((s) => s.activeStepIndex);
  const prefs = useAppSelector((s) => s.prefs);

  const [voiceStatus, setVoiceStatus] = useState(VOICE_STATES.IDLE);
  const [listeningMode, setListeningMode] = useState(null); // 'web-speech' | 'recorder' | null
  const [sessionInfo, setSessionInfo] = useState(null); // { configured, mode, message }
  const [transcriptInput, setTranscriptInput] = useState('');
  const [lastHeard, setLastHeard] = useState('');
  const [assistantMessage, setAssistantMessage] = useState(null);
  const [clarifyCandidates, setClarifyCandidates] = useState([]);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [showFullRoute, setShowFullRoute] = useState(false);
  const [errorNote, setErrorNote] = useState('');

  const audioRef = useRef(null);
  const ttsAbortRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const speechRecRef = useRef(null);
  const transcriptBufferRef = useRef('');
  const suppressRecEndRef = useRef(false);
  const suppressRecorderSubmitRef = useRef(false);
  const autoVoiceHandledRef = useRef(false);

  const startLocation = useMemo(() => getLocationById(startLocationId), [startLocationId]);
  const destLocation = useMemo(
    () => (destinationLocationId ? getLocationById(destinationLocationId) : route?.to || null),
    [destinationLocationId, route]
  );
  const touchpoints = useMemo(() => getTouchpointsAlongRoute(route), [route]);

  const releaseMediaStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopAllSpeechAndListening = useCallback(() => {
    suppressRecEndRef.current = true;
    suppressRecorderSubmitRef.current = true;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    if (speechRecRef.current) {
      const rec = speechRecRef.current;
      speechRecRef.current = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    releaseMediaStream();
    setListeningMode(null);
  }, [releaseMediaStream]);

  useEffect(() => {
    return () => {
      stopAllSpeechAndListening();
    };
  }, [stopAllSpeechAndListening]);

  // Initialize from ?to=<id> URL parameter if provided (without synchronous setState)
  useEffect(() => {
    const toParam = searchParams.get('to');
    if (toParam && toParam !== getAppState().destinationLocationId) {
      calculateAndSetRoute(toParam);
    }
  }, [searchParams]);

  const effectiveVoiceStatus =
    voiceStatus === VOICE_STATES.IDLE && route?.ok ? VOICE_STATES.NAV_ACTIVE : voiceStatus;
  const displayAssistantMessage =
    assistantMessage ||
    (route?.ok
      ? `Route ready to ${route.to?.roomNumber} · ${route.to?.name}. ${route.steps[1]?.text || route.steps[0]?.text}`
      : 'Hi, I am Campus Guide. Tap the microphone or type a room, lab, or facility you want to reach.');

  const ensureSession = useCallback(async () => {
    if (sessionInfo) return sessionInfo;
    try {
      const res = await fetch('/api/elevenlabs/session', { method: 'POST' });
      const data = await res.json();
      setSessionInfo(data);
      return data;
    } catch {
      const fallback = { configured: false, mode: 'text-fallback', message: 'Offline / server unreachable.' };
      setSessionInfo(fallback);
      return fallback;
    }
  }, [sessionInfo]);

  // Speak via server-side ElevenLabs TTS (never browser SpeechSynthesis)
  const speakViaElevenLabs = useCallback(
    async (text) => {
      const st = getAppState();
      if (!st.prefs.voiceEnabled || !text) {
        setVoiceStatus(st.navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
        return;
      }

      const sess = await ensureSession();
      if (!sess?.configured) {
        setVoiceStatus(st.navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
        return;
      }

      if (ttsAbortRef.current) ttsAbortRef.current.abort();
      const ctrl = new AbortController();
      ttsAbortRef.current = ctrl;

      try {
        setVoiceStatus(VOICE_STATES.SPEAKING);
        const res = await fetch('/api/elevenlabs/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceId: st.prefs.voiceId,
            speed: st.prefs.voiceSpeed,
          }),
          signal: ctrl.signal,
        });

        if (!res.ok) {
          setVoiceStatus(st.navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
          return;
        }

        const blob = await res.blob();
        if (ctrl.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        if (!audioRef.current) audioRef.current = new Audio();
        audioRef.current.volume = st.prefs.voiceVolume;
        audioRef.current.src = url;
        audioRef.current.onended = () => {
          URL.revokeObjectURL(url);
          const cur = getAppState();
          setVoiceStatus(cur.navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
        };
        await audioRef.current.play();
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
        }
      }
    },
    [ensureSession]
  );

  // Send user utterance to authoritative /api/campus/agent and apply resulting state
  const submitUtterance = useCallback(
    async (text) => {
      const clean = (text || '').trim();
      if (!clean) return;
      stopAllSpeechAndListening();
      setLastHeard(clean);
      setTranscriptInput('');
      setErrorNote('');
      setVoiceStatus(VOICE_STATES.PROCESSING);

      const st = getAppState();
      try {
        const res = await fetch('/api/campus/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            utterance: clean,
            context: {
              startLocationId: st.startLocationId,
              startLabel: st.startLabel,
              startFloorId: st.startFloorId,
              startSource: st.startSource,
              startVerified: st.startVerified,
              destinationLocationId: st.destinationLocationId,
              accessibleOnly: st.prefs.accessibleOnly,
              activeStepIndex: st.activeStepIndex,
              language: st.prefs.language,
            },
          }),
        });
        const data = await res.json();

        setClarifyCandidates(data.candidates || []);

        if (data.action === 'stop_navigation') {
          stopActiveNavigation();
        } else if (data.action === 'enable_accessible') {
          updateAppPrefs({ accessibleOnly: true });
        } else if (data.action === 'set_start' && data.startLocationId) {
          setStartingLocation(data.startLocationId, { source: 'manual' });
        } else if (data.action === 'set_start_and_route' && data.startLocationId && data.route) {
          const chosenStart = getLocationById(data.startLocationId);
          setAppState({
            startLocationId: data.startLocationId,
            startLabel: chosenStart ? `${chosenStart.roomNumber} · ${chosenStart.name}` : data.startLocationId,
            startFloorId: chosenStart?.floorId || st.startFloorId,
            startSource: 'manual',
            startVerified: true,
            route: data.route,
            navActive: true,
            activeStepIndex: 0,
          });
        } else if ((data.action === 'start_navigation' || data.action === 'update_route') && data.route) {
          if (data.accessibleOnly) updateAppPrefs({ accessibleOnly: true });
          setAppState({
            destinationLocationId: data.destination?.id || data.route.to?.id || st.destinationLocationId,
            route: data.route,
            navActive: true,
            activeStepIndex: 0,
          });
        } else if (data.action === 'advance_step' && typeof data.stepIndex === 'number') {
          setAppState({ activeStepIndex: data.stepIndex });
        }

        setAssistantMessage(data.reply || 'Done.');
        await speakViaElevenLabs(data.reply);
      } catch {
        setVoiceStatus(VOICE_STATES.ERROR);
        setErrorNote('Could not reach Campus Guide service. Try again.');
      }
    },
    [speakViaElevenLabs, stopAllSpeechAndListening]
  );

  // Record audio via MediaRecorder and transcribe via ElevenLabs STT (/api/elevenlabs/stt)
  const startMediaRecorderSTT = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setVoiceStatus(VOICE_STATES.ERROR);
      setErrorNote('Microphone API is unavailable in this browser. Use text input below.');
      return false;
    }
    if (typeof MediaRecorder === 'undefined') {
      setVoiceStatus(VOICE_STATES.ERROR);
      setErrorNote('Audio recording is not supported in this browser. Use Chrome, Edge, or Safari.');
      return false;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
    } catch {
      setVoiceStatus(VOICE_STATES.PERMISSION_DENIED);
      setErrorNote('Microphone permission denied. Enable mic access in browser settings or type below.');
      return false;
    }

    const mimeType = pickSupportedAudioMimeType();
    let mr;
    try {
      mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      mr = new MediaRecorder(stream);
    }

    const chunks = [];
    suppressRecorderSubmitRef.current = false;
    mediaRecorderRef.current = mr;
    setListeningMode('recorder');
    setVoiceStatus(VOICE_STATES.LISTENING);

    mr.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    mr.onstop = async () => {
      const shouldSkip = suppressRecorderSubmitRef.current;
      mediaRecorderRef.current = null;
      setListeningMode(null);
      releaseMediaStream();

      if (shouldSkip) return;
      if (chunks.length === 0) {
        setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
        setErrorNote('No audio captured. Tap the mic and speak clearly.');
        return;
      }

      const finalMime = mr.mimeType || mimeType || 'audio/webm';
      const ext = getExtensionFromMime(finalMime);
      const blob = new Blob(chunks, { type: finalMime });
      const form = new FormData();
      form.append('audio', blob, `recording.${ext}`);
      form.append('language_code', prefs.language || 'en');

      setVoiceStatus(VOICE_STATES.PROCESSING);
      try {
        const sttRes = await fetch('/api/elevenlabs/stt', { method: 'POST', body: form });
        const sttData = await sttRes.json().catch(() => ({}));
        if (!sttRes.ok) {
          setVoiceStatus(VOICE_STATES.ERROR);
          setErrorNote(sttData.error || 'Could not transcribe audio. Try again or type below.');
          return;
        }
        const text = String(sttData.text || '').trim();
        if (text) {
          setLastHeard(text);
          setTranscriptInput(text);
          await submitUtterance(text);
        } else {
          setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
          setErrorNote('No speech detected. Tap the mic and try again.');
        }
      } catch {
        setVoiceStatus(VOICE_STATES.ERROR);
        setErrorNote('Could not reach speech-to-text service. Try again.');
      }
    };

    mr.onerror = () => {
      mediaRecorderRef.current = null;
      setListeningMode(null);
      releaseMediaStream();
      setVoiceStatus(VOICE_STATES.ERROR);
      setErrorNote('Microphone recording error. Try again or type below.');
    };

    mr.start();
    return true;
  }, [prefs.language, releaseMediaStream, submitUtterance]);

  // Stop active listening and transcribe/submit whatever was spoken so far
  const stopListeningAndSubmit = useCallback(() => {
    if (speechRecRef.current) {
      const rec = speechRecRef.current;
      try {
        rec.stop();
      } catch {
        const text = transcriptBufferRef.current.trim();
        speechRecRef.current = null;
        setListeningMode(null);
        if (text) submitUtterance(text);
        else setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
      }
      return;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      suppressRecorderSubmitRef.current = false;
      try {
        mediaRecorderRef.current.stop();
      } catch {
        mediaRecorderRef.current = null;
        setListeningMode(null);
        releaseMediaStream();
        setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
      }
      return;
    }
    stopAllSpeechAndListening();
    setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
  }, [releaseMediaStream, stopAllSpeechAndListening, submitUtterance]);

  // Start real microphone speech-to-text (Web Speech API live transcript, with automatic ElevenLabs STT fallback)
  const startListening = useCallback(async () => {
    // Interrupt any currently playing voice immediately
    stopAllSpeechAndListening();
    setErrorNote('');
    transcriptBufferRef.current = '';
    suppressRecEndRef.current = false;
    suppressRecorderSubmitRef.current = false;

    const SpeechRec =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    const tryFallbackToRecorder = async (reasonMsg) => {
      const sess = await ensureSession();
      if (sess?.sttAvailable && typeof MediaRecorder !== 'undefined') {
        await startMediaRecorderSTT();
        return;
      }
      setVoiceStatus(VOICE_STATES.ERROR);
      setErrorNote(
        reasonMsg ||
          'Voice recognition is unavailable here. Use Chrome/Edge/Safari or type below.'
      );
    };

    // Start Web Speech API WITHOUT holding a separate getUserMedia lock
    if (SpeechRec) {
      let handedOffToFallback = false;
      try {
        const rec = new SpeechRec();
        rec.lang = prefs.language === 'hi' ? 'hi-IN' : prefs.language === 'mr' ? 'mr-IN' : 'en-IN';
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        let finalTranscript = '';

        rec.onstart = () => {
          setListeningMode('web-speech');
          setVoiceStatus(VOICE_STATES.LISTENING);
        };

        rec.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const tr = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) {
              finalTranscript += tr + ' ';
            } else {
              interim += tr;
            }
          }
          const combined = (finalTranscript + interim).trim();
          transcriptBufferRef.current = combined;
          if (combined) {
            setLastHeard(combined);
            setTranscriptInput(combined);
          }
        };

        rec.onerror = async (event) => {
          const code = event?.error || '';
          if (code === 'aborted' && suppressRecEndRef.current) return;

          speechRecRef.current = null;
          setListeningMode(null);

          if (code === 'not-allowed') {
            suppressRecEndRef.current = true;
            setVoiceStatus(VOICE_STATES.PERMISSION_DENIED);
            setErrorNote(
              'Microphone permission denied. Allow microphone access in browser settings or type below.'
            );
            return;
          }

          if (code === 'no-speech') {
            suppressRecEndRef.current = true;
            setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
            setErrorNote('No speech detected. Tap the mic and speak clearly.');
            return;
          }

          // Common Chrome/Edge/Brave error when Google Speech service is unavailable -> fall back to ElevenLabs STT
          if (
            code === 'network' ||
            code === 'service-not-allowed' ||
            code === 'audio-capture' ||
            code === 'language-not-supported'
          ) {
            handedOffToFallback = true;
            suppressRecEndRef.current = true;
            await tryFallbackToRecorder(
              'Browser speech recognition could not connect. Enable ElevenLabs or use text input below.'
            );
            return;
          }

          suppressRecEndRef.current = true;
          setVoiceStatus(VOICE_STATES.ERROR);
          setErrorNote(`Speech recognition error (${code || 'unknown'}). Try again or type below.`);
        };

        rec.onend = () => {
          if (speechRecRef.current === rec) speechRecRef.current = null;
          setListeningMode(null);

          if (handedOffToFallback || suppressRecEndRef.current) {
            suppressRecEndRef.current = false;
            return;
          }

          const spoken = (finalTranscript.trim() || transcriptBufferRef.current.trim());
          transcriptBufferRef.current = '';
          if (spoken) {
            submitUtterance(spoken);
          } else {
            setVoiceStatus(getAppState().navActive ? VOICE_STATES.NAV_ACTIVE : VOICE_STATES.IDLE);
          }
        };

        speechRecRef.current = rec;
        setListeningMode('web-speech');
        setVoiceStatus(VOICE_STATES.LISTENING);
        rec.start();
        return;
      } catch {
        speechRecRef.current = null;
        setListeningMode(null);
        // Fall through to MediaRecorder + ElevenLabs STT
      }
    }

    await tryFallbackToRecorder(
      'Voice recognition requires Chrome/Edge/Safari or an ElevenLabs server key. Use text input below.'
    );
  }, [ensureSession, prefs.language, startMediaRecorderSTT, stopAllSpeechAndListening, submitUtterance]);

  useEffect(() => {
    if (searchParams.get('autovoice') === '1' && !autoVoiceHandledRef.current) {
      autoVoiceHandledRef.current = true;
      startListening();
    }
  }, [searchParams, startListening]);

  const startDisplayLabel =
    startLabel ||
    (startLocation ? `${startLocation.roomNumber} · ${startLocation.name}` : 'Main Entrance');

  const currentStep = route?.ok ? route.steps[activeStepIndex] || route.steps[0] : null;
  const isArrived = Boolean(route?.ok && activeStepIndex >= route.steps.length - 1);
  const progressPct =
    route?.ok && route.steps.length > 1
      ? Math.round((activeStepIndex / (route.steps.length - 1)) * 100)
      : route?.ok
      ? 100
      : 0;

  const startSuggestions = useMemo(() => {
    if (!startSearch.trim()) return [];
    return searchLocations(startSearch, { limit: 8 });
  }, [startSearch]);

  return (
    <MobileAppShell>
      <div className="mx-auto max-w-xl px-4 pb-8 pt-4 sm:px-6 sm:pt-6">
        {/* Top Assistant Identity & State Header */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
                Campus Guide
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                  effectiveVoiceStatus === VOICE_STATES.LISTENING
                    ? 'bg-emerald-100 text-emerald-800'
                    : effectiveVoiceStatus === VOICE_STATES.SPEAKING
                    ? 'bg-sky-100 text-sky-900'
                    : effectiveVoiceStatus === VOICE_STATES.PERMISSION_DENIED || effectiveVoiceStatus === VOICE_STATES.ERROR
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-[#e6e9f2] text-[#14161b]'
                }`}
              >
                {effectiveVoiceStatus}
              </span>
            </div>
            <h1 className="mt-0.5 font-serif text-[25px] font-bold leading-tight tracking-[-0.02em] text-[#14161b]">
              Guided Navigation
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !prefs.voiceEnabled;
                updateAppPrefs({ voiceEnabled: next });
                if (!next) stopAllSpeechAndListening();
              }}
              aria-label={prefs.voiceEnabled ? 'Mute voice output' : 'Enable voice output'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.05] bg-white text-[#14161b] shadow-xs hover:bg-slate-50"
            >
              {prefs.voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>
            {route?.ok && (
              <button
                type="button"
                onClick={() => {
                  stopAllSpeechAndListening();
                  stopActiveNavigation();
                  setLastHeard('');
                  setClarifyCandidates([]);
                  setAssistantMessage('Navigation ended. Ask for a new room whenever you are ready.');
                  setVoiceStatus(VOICE_STATES.IDLE);
                  router.replace('/navigate');
                }}
                aria-label="End navigation"
                className="flex h-10 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                <span>End</span>
              </button>
            )}
          </div>
        </header>

        {/* Starting Point Pill Bar */}
        <section className="mt-3 flex flex-col gap-2 rounded-[22px] border border-black/[0.04] bg-white px-4 py-2.5 shadow-[0_6px_22px_rgba(15,23,42,0.05)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2563eb] ring-4 ring-blue-100" />
            <span className="min-w-0 flex-1 truncate text-[#6e7480]">
              Start:{' '}
              <strong className="font-semibold text-[#14161b]">{startDisplayLabel}</strong>
            </span>
            {startVerified ? (
              <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Verified
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-[#eceef4] px-2 py-0.5 text-[10px] font-semibold text-[#6e7480]">
                Default
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setShowStartPicker((v) => !v)}
              className="rounded-full bg-[#eceef4] px-3 py-1 text-[11px] font-semibold text-[#14161b] hover:bg-slate-200"
            >
              Change Start
            </button>
            <Link
              href="/scan"
              className="inline-flex items-center gap-1 rounded-full bg-[#14161b] px-3 py-1 text-[11px] font-semibold text-white hover:bg-black"
            >
              <QrCode className="h-3 w-3" />
              <span>Scan QR</span>
            </Link>
          </div>
        </section>

        {showStartPicker && (
          <div className="mt-2 rounded-[22px] border border-black/[0.05] bg-white p-3.5 shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
            <input
              value={startSearch}
              onChange={(e) => setStartSearch(e.target.value)}
              placeholder="Search your current room or entrance..."
              className="w-full rounded-full border border-slate-200 bg-[#f5f6fa] px-4 py-2 text-xs text-[#14161b] focus:border-[#14161b] focus:bg-white focus:outline-none"
            />
            {startSuggestions.length > 0 && (
              <div className="mt-2 max-h-44 space-y-1 overflow-y-auto">
                {startSuggestions.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setStartingLocation(loc.id, { source: 'manual' });
                      setShowStartPicker(false);
                      setStartSearch('');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#f5f7fc]"
                  >
                    <span className="font-semibold text-[#14161b]">{loc.roomNumber} · {loc.name}</span>
                    <span className="text-[#6e7480]">{getFloorLabel(loc.floorId)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conversational Voice Guide Card */}
        <section className="mt-3 rounded-[24px] border border-black/[0.04] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {lastHeard && (
                <div className="mb-1 text-xs text-[#6e7480]">
                  You: <span className="italic text-[#14161b]">&ldquo;{lastHeard}&rdquo;</span>
                </div>
              )}
              <p className="text-[13.5px] font-medium leading-relaxed text-[#14161b]">
                {displayAssistantMessage}
              </p>
            </div>

            {/* Active Microphone Button */}
            <button
              type="button"
              onClick={() => {
                if (voiceStatus === VOICE_STATES.LISTENING) {
                  stopListeningAndSubmit();
                } else {
                  startListening();
                }
              }}
              aria-label={voiceStatus === VOICE_STATES.LISTENING ? 'Stop listening and transcribe' : 'Speak to Campus Guide'}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm transition ${
                voiceStatus === VOICE_STATES.LISTENING
                  ? 'animate-pulse bg-emerald-600 text-white ring-4 ring-emerald-200'
                  : voiceStatus === VOICE_STATES.SPEAKING
                  ? 'bg-[#2563eb] text-white'
                  : 'bg-[#14161b] text-white hover:bg-black'
              }`}
            >
              {voiceStatus === VOICE_STATES.PERMISSION_DENIED ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>
          </div>

          {voiceStatus === VOICE_STATES.LISTENING && (
            <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-600" />
              <span>
                {listeningMode === 'recorder'
                  ? 'Listening… tap the mic button again to convert speech to text.'
                  : 'Listening… speak now. Your words will appear below as you talk.'}
              </span>
            </div>
          )}

          {errorNote && (
            <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorNote}</span>
            </div>
          )}

          {sessionInfo && !sessionInfo.configured && (
            <div className="mt-1.5 text-[11px] text-[#6e7480]">
              Text &amp; browser voice-transcript mode active · Tap the mic or type below.
            </div>
          )}

          {clarifyCandidates.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {clarifyCandidates.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setClarifyCandidates([]);
                    submitUtterance(`Take me to room ${c.roomNumber}`);
                  }}
                  className="rounded-full bg-[#14161b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-black"
                >
                  {c.roomNumber} · {c.name} ({c.floorLabel})
                </button>
              ))}
            </div>
          )}

          {/* Pill Prompt Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitUtterance(transcriptInput);
            }}
            className="mt-3 flex items-center gap-2 rounded-full border border-black/[0.06] bg-[#f4f5f9] p-1 pl-4 focus-within:border-[#14161b] focus-within:bg-white"
          >
            <input
              value={transcriptInput}
              onChange={(e) => setTranscriptInput(e.target.value)}
              placeholder="Speak or type room, e.g. 203 or 'use lift'"
              className="min-h-[36px] flex-1 bg-transparent text-xs text-[#14161b] placeholder:text-[#868c98] focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14161b] text-white hover:bg-black"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Quick Conversational Pills */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['Repeat that', 'Use the lift', 'Where am I?', 'How far is it?'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => submitUtterance(cmd)}
                className="rounded-full bg-[#eceef4] px-3 py-1 text-[11px] font-semibold text-[#14161b] hover:bg-slate-200"
              >
                {cmd}
              </button>
            ))}
          </div>
        </section>

        {/* Uber-Style Live 2D Campus Route Map + Elevated Turn-by-Turn Bottom Sheet */}
        {route?.ok && destLocation && (
          <div className="mt-4 space-y-3">
            <UberRouteMap
              route={route}
              activeStepIndex={activeStepIndex}
              startLabel={startDisplayLabel}
              destination={destLocation}
            />

            <section className="rounded-[28px] border border-black/[0.04] bg-white p-5 shadow-[0_10px_36px_rgba(15,23,42,0.08)]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
                    {getFloorLabel(destLocation.floorId)} · Wing {destLocation.wing}
                  </div>
                  <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#14161b]">
                    {destLocation.roomNumber} · {destLocation.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextAcc = !prefs.accessibleOnly;
                    updateAppPrefs({ accessibleOnly: nextAcc });
                    calculateAndSetRoute(destLocation.id, { accessibleOnly: nextAcc });
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    prefs.accessibleOnly
                      ? 'bg-[#14161b] text-white'
                      : 'bg-[#eceef4] text-[#14161b] hover:bg-slate-200'
                  }`}
                >
                  <Accessibility className="h-3.5 w-3.5" />
                  <span>Lift Only</span>
                </button>
              </div>

              {/* Progress Strip */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-[#6e7480]">
                  <span className="flex items-center gap-1.5 font-semibold text-[#14161b]">
                    <Footprints className="h-3.5 w-3.5 text-[#2563eb]" />
                    {route.totalDistance} m · ~{route.estimatedMinutes} min
                  </span>
                  <span className="font-semibold">
                    Step {activeStepIndex + 1} of {route.steps.length}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#eceef4]">
                  <div
                    className="h-full rounded-full bg-[#14161b] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Current Single Clear Instruction */}
              <div className="mt-3.5 rounded-[20px] bg-[#f4f5f9] p-4">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#6e7480]">
                  {isArrived ? 'Arrival Confirmed' : 'Next Instruction'}
                </div>
                <div className="mt-1 flex items-center gap-2.5">
                  {isArrived ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <ArrowRight className="h-5 w-5 shrink-0 text-[#14161b]" />
                  )}
                  <p className="text-[15px] font-bold leading-snug text-[#14161b]">
                    {currentStep?.text}
                  </p>
                </div>
                {currentStep?.floorId && (
                  <div className="mt-1.5 text-xs text-[#6e7480]">
                    Floor: <strong className="text-[#14161b]">{getFloorLabel(currentStep.floorId)}</strong>
                  </div>
                )}
              </div>

              {/* Pill Action Controls */}
              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const prev = advanceNavigationStep(-1);
                    const txt = route.steps[prev]?.text;
                    if (txt) {
                      setAssistantMessage(txt);
                      speakViaElevenLabs(txt);
                    }
                  }}
                  disabled={activeStepIndex === 0}
                  className="min-h-[46px] rounded-full bg-[#eceef4] px-4 text-xs font-bold text-[#14161b] disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => speakViaElevenLabs(currentStep?.text)}
                  className="min-h-[46px] rounded-full bg-[#eceef4] px-4 text-xs font-bold text-[#14161b] hover:bg-slate-200"
                  title="Repeat instruction"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = advanceNavigationStep(1);
                    const txt = route.steps[next]?.text;
                    if (txt) {
                      setAssistantMessage(txt);
                      speakViaElevenLabs(txt);
                    }
                  }}
                  disabled={isArrived}
                  className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#14161b] px-5 text-xs font-bold text-white shadow-sm hover:bg-black disabled:bg-emerald-600"
                >
                  <span>{isArrived ? 'Arrived at Destination' : 'Next Step'}</span>
                  {!isArrived && <ChevronRight className="h-4 w-4" />}
                </button>
              </div>

              {/* Compact Route & Touchpoint Overview Toggle */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-3">
                <button
                  type="button"
                  onClick={() => setShowFullRoute((v) => !v)}
                  className="text-xs font-bold text-[#14161b] hover:underline"
                >
                  {showFullRoute ? 'Hide full route' : `View ${touchpoints.length} touchpoints & steps`}
                </button>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/plans?floor=${encodeURIComponent(currentStep?.floorId || destLocation.floorId)}&room=${encodeURIComponent(destLocation.id)}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#eceef4] px-3 py-1 text-[11px] font-semibold text-[#14161b] hover:bg-slate-200"
                  >
                    <Layers className="h-3 w-3" />
                    <span>Floor Plan</span>
                  </Link>
                  <Link
                    href="/map"
                    className="inline-flex items-center gap-1 rounded-full bg-[#eceef4] px-3 py-1 text-[11px] font-semibold text-[#14161b] hover:bg-slate-200"
                  >
                    <MapIcon className="h-3 w-3" />
                    <span>Map</span>
                  </Link>
                </div>
              </div>

            {showFullRoute && (
              <ol className="mt-3 space-y-2 border-l-2 border-slate-200 pl-3.5">
                {route.steps.map((s, idx) => (
                  <li key={idx} className="relative text-xs">
                    <span
                      className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ${
                        idx === activeStepIndex
                          ? 'bg-[#1d4ed8] ring-4 ring-blue-100'
                          : idx < activeStepIndex
                          ? 'bg-emerald-500'
                          : 'bg-slate-300'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setAppState({ activeStepIndex: idx })}
                      className={`text-left ${
                        idx === activeStepIndex ? 'font-bold text-[#1d4ed8]' : 'text-slate-600'
                      }`}
                    >
                      {s.text}
                    </button>
                  </li>
                ))}
              </ol>
            )}
            </section>
          </div>
        )}
      </div>
    </MobileAppShell>
  );
}

export default function GuidedNavigateView() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f7f4] p-6 text-sm text-slate-600">Loading Campus Guide…</div>}>
      <GuidedNavigateInner />
    </Suspense>
  );
}
