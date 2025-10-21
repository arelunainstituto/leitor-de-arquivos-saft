import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// In-memory webhook event store (dev-only)
const events: Array<{ id: string; type: string; created_at: string; payload: Record<string, any> }> = [];

export async function GET() {
  return NextResponse.json(events.slice(0, 50), { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const event = {
      id: body?.id || `ev_${Date.now()}`,
      type: body?.type || "mock.event",
      created_at: new Date().toISOString(),
      payload: body?.payload || {},
    };
    events.unshift(event);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 400 });
  }
}

export async function DELETE() {
  events.splice(0, events.length);
  return NextResponse.json({ ok: true }, { status: 200 });
}