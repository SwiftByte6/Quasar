import { NextResponse } from 'next/server';

export async function POST(request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ELEVENLABS_API_KEY is not configured on the server.' },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio');
    const languageCode = formData.get('language_code') || undefined;

    if (!audioFile) {
      return NextResponse.json({ error: 'Audio file is required.' }, { status: 400 });
    }

    const upstreamForm = new FormData();
    upstreamForm.append('file', audioFile, 'recording.webm');
    upstreamForm.append('model_id', 'scribe_v1');
    if (languageCode) upstreamForm.append('language_code', String(languageCode));

    const upstream = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method: 'POST',
      headers: { 'xi-api-key': apiKey },
      body: upstreamForm,
    });

    if (!upstream.ok) {
      const errTxt = await upstream.text().catch(() => '');
      return NextResponse.json(
        { error: `ElevenLabs STT failed (${upstream.status}). ${errTxt.slice(0, 120)}` },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    return NextResponse.json({ text: data.text || '' });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Speech-to-text error.' },
      { status: 500 }
    );
  }
}
