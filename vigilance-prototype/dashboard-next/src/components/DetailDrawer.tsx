'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Wrench,
  CheckCircle2,
  Copy,
  Check,
  Navigation,
  ShieldAlert,
  IndianRupee,
  Building2,
} from 'lucide-react';
import { Cluster, ClusterStatus, Severity } from '@/types/vigilance';
import SeverityBadge from '@/components/SeverityBadge';
import RPIProgressBar from '@/components/RPIProgressBar';
import { formatDateTime } from '@/lib/utils';
import { getIrcCostEstimate, getSlaDetails } from '@/lib/irc';

interface DetailDrawerProps {
  cluster: Cluster | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (clusterId: number, newStatus: ClusterStatus) => void;
  onFlyTo?: (lat: number, lon: number) => void;
}

export default function DetailDrawer({
  cluster,
  isOpen,
  onClose,
  onStatusChange,
  onFlyTo,
}: DetailDrawerProps) {
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!cluster) return null;

  const copyCoordinates = () => {
    navigator.clipboard.writeText(`${cluster.centroid_lat.toFixed(6)}, ${cluster.centroid_lon.toFixed(6)}`);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  const irc = getIrcCostEstimate(cluster.dominant_type, cluster.detection_count);
  const sla = getSlaDetails(cluster);

  const handleStatusUpdate = async (nextStatus: ClusterStatus) => {
    if (!onStatusChange) return;
    setIsUpdating(true);
    try {
      await onStatusChange(cluster.id, nextStatus);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity"
        />
      )}

      {/* Slide-out Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-heading"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 h-full w-full sm:w-[430px] bg-[#0B0E14] border-l border-white/[0.08] text-zinc-100 z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-out overscroll-contain ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/[0.08] bg-[#07090D] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 font-mono">
            <h2 id="drawer-heading" className="text-amber-400 font-bold text-sm tabular-nums">
              WO-{cluster.id.toString().padStart(4, '0')}
            </h2>
            <span className="text-zinc-600">•</span>
            <SeverityBadge severity={cluster.max_severity as Severity} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="Close work order details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 text-xs">
          {/* Spatial Detection Schematic Card */}
          <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-[#07090D] aspect-video flex items-center justify-center">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
            <div className="absolute inset-4 border border-amber-500/40 bg-amber-500/[0.04] rounded-lg flex flex-col justify-between p-2.5">
              <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono text-[10px] font-semibold px-2 py-0.5 rounded self-start">
                {cluster.dominant_type} · RPI {cluster.rpi_score.toFixed(1)}
              </span>
              <span className="bg-[#07090D]/90 text-emerald-300 border border-white/[0.08] font-mono text-[10px] px-2 py-0.5 rounded self-end tabular-nums">
                {cluster.detection_count} observations within 15m
              </span>
            </div>
            <ShieldAlert className="w-10 h-10 text-zinc-700" />
          </div>

          {/* Location & GPS */}
          <div className="p-3 rounded-xl bg-[#0D1017] border border-white/[0.08] space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-sm text-zinc-100">{cluster.road_name}</div>
                {cluster.nearest_poi && (
                  <div className="text-zinc-400 text-xs mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      Near {cluster.nearest_poi} (~{cluster.poi_distance_m}m)
                    </span>
                  </div>
                )}
              </div>
              {onFlyTo && (
                <button
                  type="button"
                  onClick={() => onFlyTo(cluster.centroid_lat, cluster.centroid_lon)}
                  className="px-2.5 py-1 rounded-md bg-white/[0.05] text-zinc-200 border border-white/[0.08] hover:bg-white/[0.1] text-[11px] font-mono font-medium flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                >
                  <Navigation className="w-3 h-3 text-amber-400" />
                  <span>Focus Map</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#07090D] border border-white/[0.06] font-mono text-[11px]">
              <span className="text-zinc-300 tabular-nums">
                {cluster.centroid_lat.toFixed(6)}°N, {cluster.centroid_lon.toFixed(6)}°E
              </span>
              <button
                type="button"
                onClick={copyCoordinates}
                className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1 text-[10px] cursor-pointer"
              >
                {copiedCoords ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RPI Breakdown */}
          <div className="p-3 rounded-xl bg-[#0D1017] border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-400 font-semibold">ROAD PRIORITY INDEX</span>
              <span className="font-bold text-amber-400 text-sm tabular-nums">
                {cluster.rpi_score.toFixed(1)} / 100
              </span>
            </div>
            <RPIProgressBar score={cluster.rpi_score} showLabel={false} />
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px] text-zinc-400">
              <div>
                Severity: <span className="text-zinc-200">40%</span>
              </div>
              <div>
                Spatial Density: <span className="text-zinc-200">25%</span>
              </div>
              <div>
                Corridor Class: <span className="text-zinc-200">20%</span>
              </div>
              <div>
                POI Proximity: <span className="text-zinc-200">15%</span>
              </div>
            </div>
          </div>

          {/* IRC Repair Estimate */}
          <div className="p-3 rounded-xl bg-[#0D1017] border border-white/[0.08] space-y-2 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 text-[11px] font-semibold flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                <span>INDICATIVE IRC ESTIMATE</span>
              </span>
              <span className="text-emerald-400 font-bold text-sm tabular-nums">
                ₹{irc.total.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#07090D] border border-white/[0.06] space-y-1 text-[11px]">
              <div className="flex justify-between text-zinc-300">
                <span>Standard Rate</span>
                <span className="text-amber-400">{irc.rate}</span>
              </div>
              <div className="flex justify-between text-zinc-300">
                <span>Estimated Extent</span>
                <span className="text-zinc-200">{irc.areaStr}</span>
              </div>
              <div className="flex justify-between text-zinc-400 text-[10px] pt-1 border-t border-white/[0.06]">
                <span>Specification</span>
                <span className="text-zinc-300 text-right">{irc.spec}</span>
              </div>
            </div>
          </div>

          {/* Contractor & SLA */}
          <div className="p-3 rounded-xl bg-[#0D1017] border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-400 text-[11px] font-mono font-semibold flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-amber-400" />
                <span>CONTRACTOR & SLA</span>
              </span>
              <span className={`px-2 py-0.5 rounded border text-[10px] font-mono ${sla.color}`}>
                {sla.label}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#07090D] border border-white/[0.06] space-y-1 text-xs">
              <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                <span>{cluster.contractor_name || 'Zone Maintenance Unit'}</span>
              </div>
              <div className="text-[11px] text-zinc-400 font-mono">
                Contact: {cluster.contractor_contact || 'Municipal Control Room'}
              </div>
              <div className="text-[10px] text-zinc-500 font-mono">
                Logged: {formatDateTime(cluster.created_at)}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/[0.08] bg-[#07090D] flex items-center gap-2 shrink-0 font-mono text-xs">
          {cluster.status !== 'assigned' && cluster.status !== 'resolved' && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate('assigned')}
              className="flex-1 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isUpdating ? (
                <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Wrench className="w-4 h-4" />
              )}
              <span>{isUpdating ? 'Assigning...' : 'Dispatch Repair Crew'}</span>
            </button>
          )}

          {cluster.status === 'assigned' && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate('resolved')}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isUpdating ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{isUpdating ? 'Resolving...' : 'Mark Resolved'}</span>
            </button>
          )}

          {cluster.status === 'resolved' && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate('open')}
              className="flex-1 py-2.5 bg-white/[0.06] hover:bg-white/[0.1] text-zinc-200 font-semibold rounded-lg transition-colors border border-white/[0.1] flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <span>{isUpdating ? 'Reopening...' : 'Re-open Work Order'}</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
