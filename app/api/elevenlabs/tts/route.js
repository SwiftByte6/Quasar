import { NextResponse } from 'next/server';

const DEFAULT_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL'; // Sarah — calm, clear conversational voice

export async function POST(request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ELEVENLABS_API_KEY is not configured on the server.' },
      { status: 503 }
    );
  }

  try {
    const { text, voiceId, speed = 1.0 } = await request.json();
    const cleanText = String(text || '').trim().slice(0, 600);
    if (!cleanText) {
      return NextResponse.json({ error: 'Text is required.' }, { status: 400 });
    }

    const vid = voiceId || process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
    const clampedSpeed = Math.max(0.7, Math.min(1.2, Number(speed) || 1.0));

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}/stream`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: cleanText,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.78,
            speed: clampedSpeed,
          },
        }),
      }
    );

    if (!upstream.ok) {
      const errTxt = await upstream.text().catch(() => '');
      return NextResponse.json(
        { error: `ElevenLabs TTS failed (${upstream.status}). ${errTxt.slice(0, 120)}` },
        { status: upstream.status }
      );
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Speech synthesis error.' },
      { status: 500 }
    );
  }
}
