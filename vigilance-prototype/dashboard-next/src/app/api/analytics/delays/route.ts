import { NextResponse } from 'next/server';
import { getRouteDelaysData } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/analytics/delays');
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }
  return NextResponse.json(getRouteDelaysData());
}
