import { NextResponse } from 'next/server';
import { getStoredStats } from '@/lib/serverStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/stats');
  if (proxied.ok) {
    return NextResponse.json(proxied.data, {
      headers: { 'X-Data-Source': proxied.source },
    });
  }

  return NextResponse.json(getStoredStats(), {
    headers: { 'X-Data-Source': 'NextJS-InMemory-Demo' },
  });
}
