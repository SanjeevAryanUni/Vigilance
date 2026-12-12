import { Cluster, ClusterStatus, DashboardStats, Detection } from '@/types/vigilance';

export const getApiBase = (): string => {
  if (typeof window !== 'undefined') {
    const custom = localStorage.getItem('vigilance_api_url');
    if (custom) return custom.replace(/\/$/, '');
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  return '';
};

export const API_BASE = getApiBase();

export const getAuthHeaders = (): Record<string, string> => {
  const key =
    (typeof window !== 'undefined' ? localStorage.getItem('vigilance_api_key') : null) ||
    process.env.NEXT_PUBLIC_API_KEY ||
    'vigilance_sih_2026';
  return key ? { 'X-API-Key': key } : {};
};

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
  backend_connected?: boolean;
  mode?: 'fastapi' | 'demo-store' | string;
}

/**
 * Fetches JSON from an explicit custom backend base URL if configured, and falls back
 * transparently to the relative Next.js Route Handler (/api/...) if unavailable.
 */
async function fetchApiJson<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  const base = getApiBase();
  const options: RequestInit = { cache: 'no-store', ...init };

  if (base) {
    try {
      const res = await fetch(`${base}${path}`, options);
      if (res.ok) return (await res.json()) as T;
    } catch {
      // Fall through to local Next.js API route
    }
  }

  try {
    const res = await fetch(path, options);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getHealth(): Promise<HealthResponse | null> {
  return fetchApiJson<HealthResponse>('/api/health');
}

export async function getStats(): Promise<DashboardStats | null> {
  return fetchApiJson<DashboardStats>('/api/stats');
}

export async function getDetections(limit = 50): Promise<Detection[] | null> {
  return fetchApiJson<Detection[]>(`/api/detections?limit=${limit}`);
}

export async function getClusters(): Promise<Cluster[] | null> {
  return fetchApiJson<Cluster[]>('/api/clusters');
}

export async function updateClusterStatus(clusterId: number, status: ClusterStatus): Promise<boolean> {
  const res = await fetchApiJson<{ status?: string }>(
    `/api/clusters/${clusterId}/status?status=${status}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ status }),
    }
  );
  return res !== null;
}

export async function triggerDedup(): Promise<{ status: string; clusters_updated: number } | null> {
  return fetchApiJson<{ status: string; clusters_updated: number }>('/api/trigger-dedup', {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
    },
  });
}

export async function createDetection(data: Partial<Detection>): Promise<Detection | null> {
  const json = await fetchApiJson<{ data?: Detection } | Detection>('/api/detections', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  });
  if (!json) return null;
  return (json as { data?: Detection }).data || (json as Detection);
}

export async function getTrafficStats(): Promise<{
  vehicles_today?: number;
  pedestrians_today?: number;
  average_density?: string;
  total_observations?: number;
  vehicles_24h?: number;
  pedestrians_24h?: number;
  avg_speed_kmh?: number;
  active_monitors?: number;
} | null> {
  const data = await fetchApiJson<Record<string, any>>('/api/traffic/stats');
  if (!data) return null;
  return {
    vehicles_today: data.vehicles_today ?? data.vehicles_24h ?? 0,
    pedestrians_today: data.pedestrians_today ?? data.pedestrians_24h ?? 0,
    average_density: data.average_density ?? 'moderate',
    total_observations: data.total_observations ?? data.vehicles_24h ?? 0,
    vehicles_24h: data.vehicles_24h ?? data.vehicles_today ?? 0,
    pedestrians_24h: data.pedestrians_24h ?? data.pedestrians_today ?? 0,
    avg_speed_kmh: data.avg_speed_kmh ?? 38.5,
    active_monitors: data.active_monitors ?? 5,
  };
}

export async function getCongestion(): Promise<any[] | null> {
  return fetchApiJson<any[]>('/api/congestion');
}

export async function getCongestionHeatmap(): Promise<any[] | null> {
  return fetchApiJson<any[]>('/api/heatmap/congestion');
}

export async function getIncidents(): Promise<any[] | null> {
  return fetchApiJson<any[]>('/api/incidents');
}

export async function reportIncident(data: any): Promise<any | null> {
  return fetchApiJson<any>('/api/incidents', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  });
}

export async function createIncident(data: {
  incident_type: string;
  plate_text?: string;
  plate_confidence?: number;
  lat: number;
  lon: number;
  vehicle_id?: string;
  timestamp?: string;
  image_b64?: string | null;
}): Promise<boolean> {
  const res = await reportIncident(data);
  return res !== null;
}

export async function getOdMatrix(): Promise<{
  matrix: Record<string, Record<string, number>>;
  pairs: any[];
  stops: string[];
  total_trips: number;
} | null> {
  return fetchApiJson('/api/analytics/od-matrix');
}

export async function getRouteDelays(): Promise<any[] | null> {
  return fetchApiJson<any[]>('/api/analytics/delays');
}

export async function getFleetPositions(): Promise<any[] | null> {
  return fetchApiJson<any[]>('/api/fleet/positions');
}

export async function ingestTraffic(data: any): Promise<any | null> {
  return fetchApiJson<any>('/api/traffic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function createTrafficObservation(data: {
  vehicle_count: number;
  pedestrian_count: number;
  density: string;
  lat: number;
  lon: number;
  road_name?: string;
  vehicle_id?: string;
  timestamp?: string;
}): Promise<boolean> {
  const res = await ingestTraffic(data);
  return res !== null;
}
