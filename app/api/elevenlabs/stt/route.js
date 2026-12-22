import { NextResponse } from 'next/server';

function getFileExtension(mimeType = '', fileName = '') {
  const lowerMime = String(mimeType).toLowerCase();
  if (lowerMime.includes('mp4') || lowerMime.includes('m4a')) return 'mp4';
  if (lowerMime.includes('ogg')) return 'ogg';
  if (lowerMime.includes('wav')) return 'wav';
  if (lowerMime.includes('mpeg') || lowerMime.includes('mp3')) return 'mp3';
  if (lowerMime.includes('webm')) return 'webm';
  const match = String(fileName).match(/\.([a-z0-9]+)$/i);
  return match ? match[1].toLowerCase() : 'webm';
}

function normalizeLanguageCode(raw) {
  const value = String(raw || '').trim().toLowerCase();
  if (!value) return undefined;
  if (value.startsWith('hi')) return 'hi';
  if (value.startsWith('mr')) return 'mr';
  if (value.startsWith('en')) return 'en';
  return value.split('-')[0];
}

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
    const languageCode = normalizeLanguageCode(formData.get('language_code'));

    if (!audioFile || typeof audioFile === 'string') {
      return NextResponse.json({ error: 'Audio file is required.' }, { status: 400 });
    }

    if (typeof audioFile.size === 'number' && audioFile.size === 0) {
      return NextResponse.json({ error: 'Recorded audio is empty.' }, { status: 400 });
    }

    const ext = getFileExtension(audioFile.type, audioFile.name);
    const upstreamForm = new FormData();
    upstreamForm.append('file', audioFile, `recording.${ext}`);
    upstreamForm.append('model_id', 'scribe_v1');
    if (languageCode) upstreamForm.append('language_code', languageCode);

    const upstream = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method: 'POST',
      headers: { 'xi-api-key': apiKey },
      body: upstreamForm,
    });

    if (!upstream.ok) {
      const errTxt = await upstream.text().catch(() => '');
      return NextResponse.json(
        { error: `ElevenLabs STT failed (${upstream.status}). ${errTxt.slice(0, 160)}` },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    return NextResponse.json({ text: String(data.text || '').trim() });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Speech-to-text error.' },
      { status: 500 }
    );
  }
}
