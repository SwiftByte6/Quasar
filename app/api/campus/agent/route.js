import { NextResponse } from 'next/server';
import { executeCampusTool, processCampusUtterance } from '@/features/campus/services/voiceAgentEngine';

export async function POST(request) {
  try {
    const body = await request.json();
    const { tool, args, utterance, context = {} } = body || {};

    if (tool) {
      const result = executeCampusTool(tool, args, context);
      return NextResponse.json(result);
    }

    const response = processCampusUtterance(utterance, context);
    return NextResponse.json(response);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Campus agent failed to process request.' },
      { status: 400 }
    );
  }
}
