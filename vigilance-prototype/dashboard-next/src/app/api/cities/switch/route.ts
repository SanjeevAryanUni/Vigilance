import { NextRequest, NextResponse } from 'next/server';
import { switchStoredCity } from '@/lib/telemetryStore';
import { proxyFastApiJson } from '@/lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const cityKey = req.nextUrl.searchParams.get('city_key') || '';
  if (!cityKey) {
    return NextResponse.json({ error: 'city_key query parameter is required' }, { status: 400 });
  }

  const proxied = await proxyFastApiJson(`/api/cities/switch?city_key=${encodeURIComponent(cityKey)}`, {
    method: 'POST',
  });
  if (proxied.ok) {
    return NextResponse.json(proxied.data);
  }

  const switched = switchStoredCity(cityKey);
  if (!switched) {
    return NextResponse.json({ error: `Unsupported city_key: ${cityKey}` }, { status: 400 });
  }

  return NextResponse.json(switched);
}
