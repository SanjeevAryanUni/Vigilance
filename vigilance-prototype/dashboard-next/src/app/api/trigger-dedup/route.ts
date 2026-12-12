import { NextResponse } from 'next/server';
import { reclusterDetections } from '@/lib/serverStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function POST() {
  const proxied = await proxyFastApiJson('/api/trigger-dedup', { method: 'POST' });
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }

  const clusters = reclusterDetections();
  return NextResponse.json({
    status: 'success',
    clusters_updated: clusters.length,
    clusters,
  });
}
