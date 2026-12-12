import { NextResponse } from 'next/server';
import { getStoredClusters } from '@/lib/serverStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const proxied = await proxyFastApiJson('/api/clusters');
  if (proxied.ok) {
    return NextResponse.json(proxied.data, {
      headers: { 'X-Data-Source': proxied.source },
    });
  }

  return NextResponse.json(getStoredClusters(), {
    headers: { 'X-Data-Source': 'NextJS-InMemory-Demo' },
  });
}
