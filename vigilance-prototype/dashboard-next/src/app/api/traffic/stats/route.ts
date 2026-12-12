import { NextResponse } from 'next/server';
import { getTrafficStatsData } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson<Record<string, unknown>>('/api/traffic/stats');
  if (proxied.ok) {
    return NextResponse.json(proxied.data, {
      headers: { 'X-Data-Source': proxied.source },
    });
  }

  return NextResponse.json(getTrafficStatsData(), {
    headers: { 'X-Data-Source': 'NextJS-InMemory-Demo' },
  });
}
