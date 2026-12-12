import { NextResponse } from 'next/server';
import { getCorridorCongestion } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/congestion');
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }
  return NextResponse.json(getCorridorCongestion());
}
