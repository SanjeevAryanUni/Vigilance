/**
 * In-memory telemetry store for Next.js runtime demo mode (Vercel/serverless fallback).
 * Mirrors the FastAPI/PostGIS contracts across traffic, ANPR incidents, fleet telemetry, and cities.
 */

export interface CityPOI {
  name: string;
  type: 'hospital' | 'school';
  lat: number;
  lon: number;
}

export interface CityConfig {
  key: 'chennai' | 'bangalore' | 'delhi';
  display_name: string;
  state: string;
  center: { lat: number; lon: number };
  zoom: number;
  municipal_body: string;
  pois: CityPOI[];
}

export interface TrafficStatsPayload {
  vehicles_today: number;
  pedestrians_today: number;
  average_density: string;
  total_observations: number;
  vehicles_24h: number;
  pedestrians_24h: number;
  avg_speed_kmh: number;
  active_monitors: number;
  is_seed: boolean;
}

export interface StoredIncident {
  id: number;
  incident_type: string;
  plate_text: string;
  plate_confidence: number;
  vehicle_class: string;
  road_name: string;
  lat: number;
  lon: number;
  speed_kmh: number;
  status: string;
  timestamp: string;
  is_seed: boolean;
}

export const CITIES_CONFIG: CityConfig[] = [
  {
    key: 'chennai',
    display_name: 'Chennai',
    state: 'Tamil Nadu',
    center: { lat: 13.0067, lon: 80.2030 },
    zoom: 11.5,
    municipal_body: 'Greater Chennai Corporation (GCC)',
    pois: [
      { name: 'Apollo Hospital, Greams Rd', type: 'hospital', lat: 13.0583, lon: 80.2528 },
      { name: 'Fortis Malar Hospital, Adyar', type: 'hospital', lat: 13.0067, lon: 80.2572 },
      { name: 'MIOT International, Manapakkam', type: 'hospital', lat: 13.0214, lon: 80.1802 },
      { name: 'Madras Medical College (RGGGH)', type: 'school', lat: 13.0817, lon: 80.2778 },
      { name: 'IIT Madras, Guindy Gate', type: 'school', lat: 12.9915, lon: 80.2337 },
      { name: 'Anna University Main Campus', type: 'school', lat: 13.0102, lon: 80.2355 },
    ],
  },
  {
    key: 'bangalore',
    display_name: 'Bangalore',
    state: 'Karnataka',
    center: { lat: 12.9716, lon: 77.5946 },
    zoom: 12,
    municipal_body: 'Bruhat Bengaluru Mahanagara Palike (BBMP)',
    pois: [
      { name: 'Manipal Hospital, Old Airport Rd', type: 'hospital', lat: 12.9592, lon: 77.6499 },
      { name: 'NIMHANS Neuro Centre', type: 'hospital', lat: 12.9392, lon: 77.5959 },
      { name: 'Bowring and Lady Curzon Hospital', type: 'hospital', lat: 12.9822, lon: 77.6045 },
      { name: 'Indian Institute of Science (IISc)', type: 'school', lat: 13.0219, lon: 77.5671 },
      { name: 'National Public School, Indiranagar', type: 'school', lat: 12.9746, lon: 77.6412 },
    ],
  },
  {
    key: 'delhi',
    display_name: 'Delhi NCR',
    state: 'Delhi',
    center: { lat: 28.6139, lon: 77.2090 },
    zoom: 12,
    municipal_body: 'Municipal Corporation of Delhi (MCD)',
    pois: [
      { name: 'AIIMS New Delhi, Ansari Nagar', type: 'hospital', lat: 28.5672, lon: 77.2100 },
      { name: 'Safdarjung Hospital', type: 'hospital', lat: 28.5681, lon: 77.2063 },
      { name: 'Sir Ganga Ram Hospital', type: 'hospital', lat: 28.6382, lon: 77.1897 },
      { name: 'IIT Delhi, Hauz Khas', type: 'school', lat: 28.5450, lon: 77.1926 },
      { name: 'Delhi Public School, R.K. Puram', type: 'school', lat: 28.5638, lon: 77.1770 },
    ],
  },
];

interface TelemetryGlobalState {
  activeCity: CityConfig['key'];
  traffic: {
    vehicles: number;
    pedestrians: number;
    observations: number;
    speedSamples: number[];
    monitors: Set<string>;
    isSeed: boolean;
  };
  incidents: StoredIncident[];
}

const g = globalThis as unknown as { __VIGILANCE_TELEMETRY_STORE__?: TelemetryGlobalState };

function getStore(): TelemetryGlobalState {
  if (!g.__VIGILANCE_TELEMETRY_STORE__) {
    const nowIso = new Date().toISOString();
    g.__VIGILANCE_TELEMETRY_STORE__ = {
      activeCity: 'chennai',
      traffic: {
        vehicles: 14280,
        pedestrians: 4860,
        observations: 412,
        speedSamples: [28.5, 34.0, 22.4, 41.2, 31.8],
        monitors: new Set([
          'BUS-TN01-1042',
          'BUS-TN02-3891',
          'MUNICIPAL-TRUCK-07',
          'PATROL-VAN-12',
          'BUS-TN22-5501',
        ]),
        isSeed: true,
      },
      incidents: [
        {
          id: 1,
          incident_type: 'rash_driving',
          plate_text: 'TN09BK4481',
          plate_confidence: 0.94,
          vehicle_class: 'motorcycle',
          road_name: 'Anna Salai (Mount Road)',
          lat: 13.0604,
          lon: 80.2496,
          speed_kmh: 78.4,
          status: 'flagged',
          timestamp: nowIso,
          is_seed: true,
        },
        {
          id: 2,
          incident_type: 'speeding',
          plate_text: 'TN22CZ9012',
          plate_confidence: 0.89,
          vehicle_class: 'car',
          road_name: 'GST Road (NH-32)',
          lat: 12.9516,
          lon: 80.1462,
          speed_kmh: 92.1,
          status: 'investigating',
          timestamp: nowIso,
          is_seed: true,
        },
        {
          id: 3,
          incident_type: 'bus_bay_obstruction',
          plate_text: 'TN01AX3319',
          plate_confidence: 0.86,
          vehicle_class: 'truck',
          road_name: 'Guindy Kathipara Cloverleaf',
          lat: 13.0067,
          lon: 80.2030,
          speed_kmh: 64.0,
          status: 'resolved',
          timestamp: nowIso,
          is_seed: true,
        },
      ],
    };
  }
  return g.__VIGILANCE_TELEMETRY_STORE__;
}

export function getTrafficStatsData(): TrafficStatsPayload {
  const { traffic } = getStore();
  const avgSpeed =
    traffic.speedSamples.length > 0
      ? traffic.speedSamples.reduce((a, b) => a + b, 0) / traffic.speedSamples.length
      : 31.6;
  const density = avgSpeed < 22 ? 'heavy' : avgSpeed < 34 ? 'moderate' : 'light';

  return {
    vehicles_today: traffic.vehicles,
    pedestrians_today: traffic.pedestrians,
    average_density: density,
    total_observations: traffic.observations,
    vehicles_24h: traffic.vehicles,
    pedestrians_24h: traffic.pedestrians,
    avg_speed_kmh: Number(avgSpeed.toFixed(1)),
    active_monitors: traffic.monitors.size,
    is_seed: traffic.isSeed,
  };
}

export function recordTrafficObservation(input: {
  vehicle_count?: number;
  pedestrian_count?: number;
  speed_kmh?: number;
  vehicle_id?: string;
}) {
  const { traffic } = getStore();
  traffic.vehicles += Math.max(0, Number(input.vehicle_count) || 0);
  traffic.pedestrians += Math.max(0, Number(input.pedestrian_count) || 0);
  traffic.observations += 1;
  if (typeof input.speed_kmh === 'number' && !Number.isNaN(input.speed_kmh)) {
    traffic.speedSamples.push(input.speed_kmh);
    if (traffic.speedSamples.length > 50) traffic.speedSamples.shift();
  }
  if (input.vehicle_id) traffic.monitors.add(input.vehicle_id);
  traffic.isSeed = false;

  return {
    status: 'success',
    id: traffic.observations,
    stats: getTrafficStatsData(),
  };
}

export function getStoredIncidents(limit = 50): StoredIncident[] {
  return getStore().incidents.slice(0, limit);
}

export function addStoredIncident(input: Partial<StoredIncident>): StoredIncident {
  const store = getStore();
  const nextId = store.incidents.length > 0 ? Math.max(...store.incidents.map((i) => i.id)) + 1 : 1;
  const item: StoredIncident = {
    id: nextId,
    incident_type: input.incident_type || 'rash_driving',
    plate_text: input.plate_text || 'TN09XX0000',
    plate_confidence: Number(input.plate_confidence ?? 0.88),
    vehicle_class: input.vehicle_class || 'car',
    road_name: input.road_name || 'GST Road (NH-32)',
    lat: Number(input.lat ?? 13.0067),
    lon: Number(input.lon ?? 80.203),
    speed_kmh: Number(input.speed_kmh ?? 54.0),
    status: input.status || 'flagged',
    timestamp: new Date().toISOString(),
    is_seed: false,
  };
  store.incidents.unshift(item);
  if (store.incidents.length > 100) store.incidents.pop();
  return item;
}

export function getCitiesPayload() {
  const active = getStore().activeCity;
  return {
    cities: CITIES_CONFIG.map((c) => ({ ...c, is_active: c.key === active })),
    active,
  };
}

export function switchStoredCity(cityKey: string) {
  const match = CITIES_CONFIG.find((c) => c.key === cityKey.toLowerCase());
  if (!match) return null;
  getStore().activeCity = match.key;
  return {
    status: 'ok',
    active_city: match.key,
    display_name: match.display_name,
    center: match.center,
    zoom: match.zoom,
  };
}

export function getCorridorCongestion() {
  return [
    { corridor: 'Kathipara Junction', congestion_level: 88, avg_speed_kmh: 14, density: 'gridlock', tti: 2.3 },
    { corridor: 'GST Road (NH-32)', congestion_level: 78, avg_speed_kmh: 22, density: 'heavy', tti: 1.9 },
    { corridor: 'Anna Salai', congestion_level: 65, avg_speed_kmh: 28, density: 'moderate', tti: 1.6 },
    { corridor: 'Poonamallee High Rd', congestion_level: 60, avg_speed_kmh: 31, density: 'moderate', tti: 1.5 },
    { corridor: 'OMR Expressway', congestion_level: 52, avg_speed_kmh: 38, density: 'moderate', tti: 1.3 },
    { corridor: '100 Feet Inner Ring', congestion_level: 45, avg_speed_kmh: 44, density: 'light', tti: 1.2 },
    { corridor: 'ECR Coastal Corridor', congestion_level: 30, avg_speed_kmh: 52, density: 'free_flow', tti: 1.0 },
  ];
}

export function getCongestionHeatmapData() {
  return [
    { lat: 13.0067, lon: 80.2030, intensity: 0.92, corridor: 'Kathipara Junction' },
    { lat: 12.9516, lon: 80.1462, intensity: 0.81, corridor: 'Chromepet GST' },
    { lat: 13.0604, lon: 80.2496, intensity: 0.74, corridor: 'Anna Salai' },
    { lat: 12.9719, lon: 80.2500, intensity: 0.58, corridor: 'Taramani OMR' },
    { lat: 12.8231, lon: 80.0442, intensity: 0.64, corridor: 'SRM Potheri NH-32' },
  ];
}

export function getRouteDelaysData() {
  return [
    {
      route: 'Tambaram → Guindy (GST Rd)',
      free_flow_time_min: 28,
      estimated_time_min: 49,
      delay_min: 21,
      bottleneck: 'Chromepet Flyover Infill',
    },
    {
      route: 'Koyambedu → Kathipara (Inner Ring)',
      free_flow_time_min: 18,
      estimated_time_min: 34,
      delay_min: 16,
      bottleneck: 'Ashok Pillar Diversion',
    },
    {
      route: 'Guindy → Central (Anna Salai)',
      free_flow_time_min: 24,
      estimated_time_min: 36,
      delay_min: 12,
      bottleneck: 'Nandanam Metro Crossing',
    },
    {
      route: 'Madhya Kailash → Sholinganallur (OMR)',
      free_flow_time_min: 22,
      estimated_time_min: 31,
      delay_min: 9,
      bottleneck: 'Perungudi Toll Plaza',
    },
  ];
}

export function getOdMatrixData() {
  return {
    zones: ['Tambaram', 'Guindy', 'Central', 'OMR Tech', 'Koyambedu'],
    matrix: [
      [0, 4820, 3150, 2400, 1950],
      [4100, 0, 5280, 3890, 3410],
      [2900, 4980, 0, 2150, 4220],
      [2150, 3740, 1890, 0, 1620],
      [1850, 3290, 4110, 1450, 0],
    ],
  };
}

export function getFleetPositionsData() {
  const nowIso = new Date().toISOString();
  return [
    {
      vehicle_id: 'BUS-TN01-1042',
      lat: 13.0067,
      lon: 80.2030,
      speed_kmh: 42.0,
      road_name: 'Kathipara Cloverleaf Junction',
      status: 'active',
      last_ping: '2s ago',
      timestamp: nowIso,
      is_seed: true,
    },
    {
      vehicle_id: 'BUS-TN02-3891',
      lat: 13.0604,
      lon: 80.2496,
      speed_kmh: 38.0,
      road_name: 'Anna Salai (Mount Road)',
      status: 'active',
      last_ping: '4s ago',
      timestamp: nowIso,
      is_seed: true,
    },
    {
      vehicle_id: 'MUNICIPAL-TRUCK-07',
      lat: 12.8231,
      lon: 80.0442,
      speed_kmh: 28.0,
      road_name: 'SRM Potheri Corridor',
      status: 'active',
      last_ping: '1s ago',
      timestamp: nowIso,
      is_seed: true,
    },
    {
      vehicle_id: 'PATROL-VAN-12',
      lat: 12.9516,
      lon: 80.1462,
      speed_kmh: 46.0,
      road_name: 'GST Road (NH-32)',
      status: 'active',
      last_ping: '6s ago',
      timestamp: nowIso,
      is_seed: true,
    },
    {
      vehicle_id: 'BUS-TN22-5501',
      lat: 12.9719,
      lon: 80.2500,
      speed_kmh: 34.0,
      road_name: 'Old Mahabalipuram Road (OMR)',
      status: 'active',
      last_ping: '3s ago',
      timestamp: nowIso,
      is_seed: true,
    },
  ];
}
