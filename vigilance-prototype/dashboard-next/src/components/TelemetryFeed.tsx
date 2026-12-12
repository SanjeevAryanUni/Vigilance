'use client';

import React, { useEffect, useState } from 'react';
import { Detection } from '@/types/vigilance';
import { DEFECT_INFO } from '@/lib/constants';
import { formatTimeAgo } from '@/lib/utils';
import SeverityBadge from './SeverityBadge';
import { Radio, Truck, MapPin } from 'lucide-react';

interface TelemetryFeedProps {
  detections: Detection[];
  maxItems?: number;
  className?: string;
}

export default function TelemetryFeed({ detections, maxItems = 15, className }: TelemetryFeedProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visible = detections.slice(0, maxItems);

  return (
    <div
      className={`flex flex-col bg-[#0D1017]/90 border border-white/[0.08] rounded-xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ${className || ''}`}
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-amber-400" />
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-200">
            Ingest Telemetry Stream
          </h2>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/[0.08] tabular-nums">
          {detections.length} events
        </span>
      </div>

      {/* Feed List */}
      <ul className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar min-h-0">
        {visible.map((det) => {
          const defectMeta = DEFECT_INFO[det.defect_type] || {
            name: det.defect_type,
            color: '#F59E0B',
            desc: '',
          };

          return (
            <li
              key={det.id}
              className="p-2.5 rounded-lg bg-[#090C12] hover:bg-white/[0.03] border border-white/[0.06] border-l-2 border-l-amber-500/70 transition-colors text-xs flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <SeverityBadge severity={det.severity} showDot={false} />
                  <span className="font-semibold text-zinc-200 font-mono text-[11px] truncate">
                    {det.defect_type} · {defectMeta.name}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-zinc-500 shrink-0 tabular-nums">
                  {mounted ? formatTimeAgo(det.timestamp) : 'recent'}
                </span>
              </div>

              <div className="text-[11px] text-zinc-400 flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-zinc-500 shrink-0" />
                <span className="truncate">{det.road_name || 'GST Road Corridor'}</span>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1 border-t border-white/[0.05]">
                <div className="flex items-center gap-1">
                  <Truck className="w-3 h-3" />
                  <span>{det.vehicle_id}</span>
                </div>
                <div className="text-amber-400 font-semibold tabular-nums">
                  {(det.confidence * 100).toFixed(0)}% conf
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
