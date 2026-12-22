import { NextResponse } from 'next/server';

/**
 * Server-side ElevenLabs session initializer.
 * Never exposes ELEVENLABS_API_KEY to the client.
 * Supports ElevenLabs Conversational AI (ElevenAgents) when ELEVENLABS_AGENT_ID is configured,
 * ElevenLabs Speech Engine (TTS/STT) when ELEVENLABS_API_KEY is configured,
 * or graceful text fallback if keys are absent.
 */
export async function POST() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      mode: 'text-fallback',
      message: 'ElevenLabs API key is not configured on the server. Using text-guided mode.',
    });
  }

  if (agentId) {
    try {
      const res = await fetch(
        `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
        {
          method: 'GET',
          headers: { 'xi-api-key': apiKey },
          cache: 'no-store',
        }
      );

      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({
          configured: true,
          mode: 'convai',
          signedUrl: data.signed_url,
          ttsAvailable: true,
          sttAvailable: true,
        });
      }
    } catch {
      // Fall back cleanly to server-controlled ElevenLabs Speech Engine (TTS + STT)
    }
  }

  return NextResponse.json({
    configured: true,
    mode: 'speech-engine',
    ttsAvailable: true,
    sttAvailable: true,
  });
}
