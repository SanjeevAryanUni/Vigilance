import { NextRequest, NextResponse } from 'next/server';
import { getStoredClusters, updateStoredClusterStatus } from '@/lib/serverStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

async function handleStatusUpdate(req: NextRequest, clusterIdParam: string) {
  const clusterId = Number(clusterIdParam);
  if (!Number.isFinite(clusterId)) {
    return NextResponse.json({ error: 'Invalid cluster ID' }, { status: 400 });
  }

  let nextStatus = req.nextUrl.searchParams.get('status') || '';
  if (!nextStatus) {
    try {
      const body = await req.json();
      nextStatus = String(body?.status || '');
    } catch {
      // ignore empty body
    }
  }

  if (!['open', 'assigned', 'resolved'].includes(nextStatus)) {
    return NextResponse.json({ error: 'Status must be open, assigned, or resolved' }, { status: 400 });
  }

  const proxied = await proxyFastApiJson(
    `/api/clusters/${clusterId}/status?status=${encodeURIComponent(nextStatus)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    }
  );
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }

  const updated = updateStoredClusterStatus(clusterId, nextStatus);
  if (!updated) {
    return NextResponse.json({ error: 'Cluster not found' }, { status: 404 });
  }

  const cluster = getStoredClusters().find((c) => c.id === clusterId) || null;
  return NextResponse.json({ status: 'success', cluster });
}

export async function POST(req: NextRequest, context: { params: { id: string } }) {
  return handleStatusUpdate(req, context.params.id);
}

export async function PATCH(req: NextRequest, context: { params: { id: string } }) {
  return handleStatusUpdate(req, context.params.id);
}
