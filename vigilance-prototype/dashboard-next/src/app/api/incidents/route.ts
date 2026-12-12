import { NextRequest, NextResponse } from 'next/server';
import { addStoredIncident, getStoredIncidents } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get('limit') || '50');
  const proxied = await proxyFastApiJson(`/api/incidents?limit=${limit}`);
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }
  return NextResponse.json(getStoredIncidents(limit));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const proxied = await proxyFastApiJson('/api/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (proxied.ok) {
      return NextResponse.json(proxied.data, { status: 201 });
    }
    const created = addStoredIncident(body);
    return NextResponse.json({ status: 'success', id: created.id, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid incident payload' }, { status: 400 });
  }
}
