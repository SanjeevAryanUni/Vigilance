import { NextResponse } from 'next/server';
import { getCongestionHeatmapData } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/heatmap/congestion');
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }
  return NextResponse.json(getCongestionHeatmapData());
}
