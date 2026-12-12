import { NextResponse } from 'next/server';
import { getConfiguredFastApiUrl, proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET() {
  const configuredUrl = getConfiguredFastApiUrl();
  const proxied = configuredUrl ? await proxyFastApiJson<Record<string, unknown>>('/api/health', {}, 1200) : null;

  if (proxied && proxied.ok) {
    return NextResponse.json({
      ...proxied.data,
      status: 'healthy',
      backend_connected: true,
      mode: 'fastapi',
      service: 'VIGILANCE FastAPI + PostGIS Backend',
      timestamp: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    status: 'healthy',
    backend_connected: false,
    mode: 'demo-store',
    service: 'VIGILANCE Next.js Interactive Demo Store',
    version: '1.1.0',
    timestamp: new Date().toISOString(),
  });
}
