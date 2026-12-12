'use client';

import React, { useState } from 'react';
import { ShieldAlert, ChevronRight, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface IncidentItem {
  id: string;
  timestamp: string;
  type: string;
  plate: string;
  confidence: number;
  location: string;
  status: 'flagged' | 'investigating' | 'resolved';
}

const DEFAULT_INCIDENTS: IncidentItem[] = [
  {
    id: 'INC-8801',
    timestamp: '10:42 AM',
    type: 'Emergency Lane Violation',
    plate: 'TN09BV4819',
    confidence: 0.94,
    location: 'Kathipara Grade Separator',
    status: 'flagged',
  },
  {
    id: 'INC-8802',
    timestamp: '10:35 AM',
    type: 'Bus Bay Obstruction',
    plate: 'TN22AX1102',
    confidence: 0.91,
    location: 'Tambaram Sanatorium',
    status: 'investigating',
  },
  {
    id: 'INC-8803',
    timestamp: '10:14 AM',
    type: 'Commercial Corridor Entry',
    plate: 'TN12QZ9921',
    confidence: 0.88,
    location: 'OMR Toll Gate',
    status: 'resolved',
  },
  {
    id: 'INC-8804',
    timestamp: '09:55 AM',
    type: 'Hazard Evasion Swerve',
    plate: 'TN01CK3390',
    confidence: 0.85,
    location: 'Guindy Race Course Rd',
    status: 'flagged',
  },
];

export default function IncidentFeed({ incidents = DEFAULT_INCIDENTS }: { incidents?: IncidentItem[] }) {
  const [selectedIncident, setSelectedIncident] = useState<string | null>(null);

  return (
    <div className="bg-[#0D1017]/90 border border-white/[0.08] rounded-xl p-3 flex flex-col font-mono text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-zinc-200">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          <span>ANPR Incident Preview</span>
        </div>
        <span className="text-[9px] text-zinc-400 bg-white/[0.05] px-1.5 py-0.5 rounded border border-white/[0.08]">
          EDGE OCR DEMO
        </span>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-[11px]">
          <caption className="sr-only">Detected ANPR incident events along fleet corridors</caption>
          <thead>
            <tr className="border-b border-white/[0.08] text-zinc-500 text-[10px] uppercase">
              <th scope="col" className="pb-1.5 font-semibold">Plate</th>
              <th scope="col" className="pb-1.5 font-semibold">Event</th>
              <th scope="col" className="pb-1.5 font-semibold">Corridor</th>
              <th scope="col" className="pb-1.5 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {incidents.map((inc) => {
              const isSelected = selectedIncident === inc.id;
              return (
                <React.Fragment key={inc.id}>
                  <tr className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-2 pr-2">
                      <button
                        type="button"
                        onClick={() => setSelectedIncident(isSelected ? null : inc.id)}
                        aria-expanded={isSelected}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10.5px] font-semibold text-amber-300 tracking-wider hover:bg-amber-500/20 transition-colors cursor-pointer"
                      >
                        <span>{inc.plate}</span>
                        <ChevronRight
                          className={cn('w-3 h-3 text-amber-400 transition-transform', isSelected && 'rotate-90')}
                        />
                      </button>
                    </td>
                    <td className="py-2 pr-2 text-zinc-200">
                      <div className="font-medium text-zinc-100">{inc.type}</div>
                      <div className="text-[9.5px] text-zinc-500 tabular-nums">
                        {inc.timestamp} · {(inc.confidence * 100).toFixed(0)}% conf
                      </div>
                    </td>
                    <td className="py-2 pr-2 text-zinc-400 truncate max-w-[115px] text-[10px]">
                      {inc.location}
                    </td>
                    <td className="py-2 text-right">
                      <span
                        className={cn(
                          'px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase inline-block border',
                          inc.status === 'flagged'
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                            : inc.status === 'investigating'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        )}
                      >
                        {inc.status}
                      </span>
                    </td>
                  </tr>

                  {isSelected && (
                    <tr className="bg-white/[0.02]">
                      <td colSpan={4} className="p-2 text-[10px] text-zinc-300">
                        <div className="p-2 rounded-lg bg-[#07090D] border border-white/[0.08] flex flex-col gap-1">
                          <div className="flex items-center justify-between text-zinc-200 font-semibold">
                            <span className="flex items-center gap-1.5">
                              <Info className="w-3 h-3 text-amber-400" />
                              Simulated ANPR Event Schema Preview
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 bg-white/[0.05] text-zinc-400 rounded border border-white/[0.08]">
                              MOCK RECORD
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-zinc-400 pt-1 text-[9.5px]">
                            <div>
                              Event ID: <span className="text-zinc-200">{inc.id}</span>
                            </div>
                            <div>
                              OCR Region: <span className="text-zinc-200">{inc.plate.slice(0, 4)} Circle</span>
                            </div>
                            <div>
                              Corridor: <span className="text-zinc-200">{inc.location}</span>
                            </div>
                            <div>
                              Confidence: <span className="text-amber-300">{(inc.confidence * 100).toFixed(0)}%</span>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
