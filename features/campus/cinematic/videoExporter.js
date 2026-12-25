/**
 * Real-time WebGL Canvas Video Exporter using browser MediaRecorder API.
 * Captures the live Three.js <canvas> stream at 30 FPS while the Cinematic Director
 * plays through all shots in sequence, then downloads the recorded video file.
 */
export function startCanvasVideoExport({
  fps = 30,
  videoBitsPerSecond = 8_000_000,
  onError,
  onComplete,
} = {}) {
  if (typeof document === 'undefined' || typeof MediaRecorder === 'undefined') {
    onError?.('Video recording is not supported in this browser.');
    return null;
  }

  const canvas = document.querySelector('canvas');
  if (!canvas || typeof canvas.captureStream !== 'function') {
    onError?.('3D WebGL canvas stream is unavailable. Switch to 3D mode first.');
    return null;
  }

  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  let stream;
  let recorder;
  const chunks = [];

  try {
    stream = canvas.captureStream(fps);
    recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType, videoBitsPerSecond } : { videoBitsPerSecond }
    );
  } catch (err) {
    onError?.(err?.message || 'Failed to initialize video recorder.');
    return null;
  }

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  recorder.onerror = (ev) => {
    onError?.(ev?.error?.message || 'Video encoding error.');
  };

  recorder.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    if (chunks.length === 0) {
      onError?.('Recorded video buffer was empty.');
      return;
    }
    const finalMime = mimeType || 'video/webm';
    const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: finalMime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vppcoe-campus-cinematic-film.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    onComplete?.({ sizeMB: +(blob.size / (1024 * 1024)).toFixed(2), ext });
  };

  recorder.start(250);
  return {
    stop: () => {
      if (recorder.state !== 'inactive') recorder.stop();
    },
  };
}
