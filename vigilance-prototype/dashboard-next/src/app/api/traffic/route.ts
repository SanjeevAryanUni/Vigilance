import { NextRequest, NextResponse } from 'next/server';
import { recordTrafficObservation } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const proxied = await proxyFastApiJson('/api/traffic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (proxied.ok) {
      return NextResponse.json(proxied.data);
    }

    const result = recordTrafficObservation(body);
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid traffic payload' }, { status: 400 });
  }
}
