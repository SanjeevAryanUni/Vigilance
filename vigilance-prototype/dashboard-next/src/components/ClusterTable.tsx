import React from 'react';
import { Cluster, ClusterStatus } from '@/types/vigilance';
import RPIProgressBar from './RPIProgressBar';
import SeverityBadge from './SeverityBadge';
import { cn } from '@/lib/utils';
import { MapPin, AlertTriangle, Building2, Clock } from 'lucide-react';

interface ClusterTableProps {
  clusters: Cluster[];
  onStatusChange?: (clusterId: number, newStatus: ClusterStatus) => void;
  onSelectCluster?: (cluster: Cluster) => void;
  maxItems?: number;
  className?: string;
}

export default function ClusterTable({
  clusters,
  onSelectCluster,
  maxItems,
  className,
}: ClusterTableProps) {
  const sorted = [...clusters].sort((a, b) => b.rpi_score - a.rpi_score);
  const items = maxItems ? sorted.slice(0, maxItems) : sorted;

  return (
    <div
      className={cn(
        'flex flex-col bg-[#0D1017]/90 border border-white/[0.08] rounded-xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
        className
      )}
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-200">
            Priority Repair Queue
          </h2>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/[0.08] tabular-nums">
          {clusters.length} sites
        </span>
      </div>

      {/* Scrollable Queue List */}
      <ul className="overflow-y-auto p-2 space-y-1.5 custom-scrollbar flex-1 min-h-0">
        {items.map((cluster, idx) => {
          const isCritical = cluster.max_severity === 'critical';
          const isHigh = cluster.max_severity === 'high';

          return (
            <li key={cluster.id}>
              <button
                type="button"
                onClick={() => onSelectCluster?.(cluster)}
                className={cn(
                  'w-full text-left p-2.5 rounded-lg bg-[#090C12] hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/[0.14] transition-colors text-xs flex flex-col gap-2 cursor-pointer border-l-2',
                  isCritical
                    ? 'border-l-rose-500'
                    : isHigh
                    ? 'border-l-amber-500'
                    : 'border-l-zinc-500'
                )}
              >
                {/* Row 1: Rank + Defect Type + Status + Severity */}
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-5 h-5 rounded bg-white/[0.05] border border-white/[0.08] text-zinc-300 text-[10px] font-mono font-semibold flex items-center justify-center shrink-0 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="font-semibold text-zinc-100 font-mono text-[11px] truncate">
                      {cluster.dominant_type}
                    </span>
                    <span
                      className={cn(
                        'text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded border uppercase shrink-0',
                        cluster.status === 'resolved'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : cluster.status === 'assigned'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                      )}
                    >
                      {cluster.status}
                    </span>
                  </div>
                  <SeverityBadge severity={cluster.max_severity} showDot={false} />
                </div>

                {/* Row 2: Corridor & POI */}
                <div className="flex flex-col gap-0.5 text-[11px] text-zinc-300 w-full">
                  <div className="flex items-center gap-1.5 truncate font-medium">
                    <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                    <span className="truncate text-zinc-200">{cluster.road_name}</span>
                  </div>
                  {cluster.nearest_poi && (
                    <div className="text-[10px] text-zinc-500 font-mono pl-4.5 truncate">
                      Near {cluster.nearest_poi} ({cluster.poi_distance_m}m)
                    </div>
                  )}
                  {cluster.contractor_name && (
                    <div className="text-[10px] text-zinc-400 font-mono pl-4.5 flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 truncate">
                        <Building2 className="w-3 h-3 text-zinc-500 shrink-0" />
                        <span className="truncate">{cluster.contractor_name}</span>
                      </span>
                      <span className="text-zinc-400 flex items-center gap-0.5 shrink-0 tabular-nums">
                        <Clock className="w-3 h-3 text-amber-400" />
                        {cluster.sla_hours || 24}h
                      </span>
                    </div>
                  )}
                </div>

                {/* Row 3: Observations + RPI */}
                <div className="grid grid-cols-12 gap-2 items-center pt-1.5 border-t border-white/[0.06] w-full">
                  <div className="col-span-5 text-[10px] font-mono text-zinc-400 tabular-nums">
                    <span className="font-semibold text-zinc-200">{cluster.detection_count}</span> passes
                  </div>
                  <div className="col-span-7">
                    <RPIProgressBar score={cluster.rpi_score} showLabel={false} />
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
