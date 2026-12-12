import { NextResponse } from 'next/server';
import { getOdMatrixData } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/analytics/od-matrix');
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }
  return NextResponse.json(getOdMatrixData());
}
