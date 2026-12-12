import { NextResponse } from 'next/server';
import { getCitiesPayload } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/cities');
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }
  return NextResponse.json(getCitiesPayload());
}
