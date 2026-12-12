import type { ClusterStatus } from '@/types/vigilance';

export interface IrcCostEstimate {
  rate: string;
  areaStr: string;
  total: number;
  spec: string;
}

export interface SlaStatusDetails {
  label: string;
  isBreached: boolean;
  tone: 'resolved' | 'breached' | 'critical' | 'active';
  color: string;
}

/**
 * Estimates indicative road remediation cost aligned with IRC SP:20 / IRC 82-2015 unit norms.
 */
export function getIrcCostEstimate(defectType: string, detectionCount: number): IrcCostEstimate {
  const norm = (defectType || '').toUpperCase();
  const count = Math.max(1, detectionCount || 1);

  if (norm.includes('D40') || norm.includes('POTHOLE')) {
    const areaM2 = Math.min(6.0, 1.2 * count);
    return {
      rate: '₹4,500/m²',
      areaStr: `${areaM2.toFixed(1)} m²`,
      total: Math.round(areaM2 * 4500),
      spec: 'IRC SP:20 Bituminous Mastic Asphalt',
    };
  }

  if (norm.includes('D20') || norm.includes('ALLIGATOR')) {
    const areaM2 = Math.min(12.0, 2.5 * count);
    return {
      rate: '₹1,800/m²',
      areaStr: `${areaM2.toFixed(1)} m²`,
      total: Math.round(areaM2 * 1800),
      spec: 'IRC 82-2015 Slurry Seal Resurfacing',
    };
  }

  const meters = Math.min(15.0, 3.0 * count);
  return {
    rate: '₹650/m',
    areaStr: `${meters.toFixed(1)} m`,
    total: Math.round(meters * 650),
    spec: 'IRC 82 Crack Bitumen Routing & Sealing',
  };
}

/**
 * Computes SLA countdown status badge styling for a work-order cluster.
 */
export function getSlaDetails(cluster: {
  status: ClusterStatus | string;
  created_at?: string;
  sla_hours?: number;
}): SlaStatusDetails {
  if (cluster.status === 'resolved') {
    return {
      label: 'RESOLVED',
      isBreached: false,
      tone: 'resolved',
      color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
    };
  }

  const createdMs = new Date(cluster.created_at || Date.now()).getTime();
  const elapsedHours = (Date.now() - createdMs) / (1000 * 60 * 60);
  const slaTarget = cluster.sla_hours || 48;
  const remaining = slaTarget - elapsedHours;

  if (remaining <= 0) {
    return {
      label: `OVERDUE (${Math.abs(Math.round(remaining))}h)`,
      isBreached: true,
      tone: 'breached',
      color: 'text-rose-300 border-rose-500/40 bg-rose-500/15 font-semibold',
    };
  }

  if (remaining < 12) {
    return {
      label: `DUE IN ${Math.round(remaining)}h`,
      isBreached: false,
      tone: 'critical',
      color: 'text-amber-300 border-amber-500/40 bg-amber-500/15 font-semibold',
    };
  }

  return {
    label: `${Math.round(remaining)}h SLA LEFT`,
    isBreached: false,
    tone: 'active',
    color: 'text-zinc-300 border-white/10 bg-white/[0.04]',
  };
}
