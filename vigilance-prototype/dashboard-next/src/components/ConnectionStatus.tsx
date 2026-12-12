'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Radio, Wifi, WifiOff } from 'lucide-react';

interface ConnectionStatusProps {
  isConnected: boolean;
  backendAvailable: boolean | null;
  lastUpdated: Date;
  className?: string;
}

export default function ConnectionStatus({
  isConnected,
  backendAvailable,
  lastUpdated,
  className,
}: ConnectionStatusProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <footer
      aria-label="Telemetry Status"
      className={cn(
        'flex items-center justify-between px-4 py-1.5 bg-[#07090D] border-t border-white/[0.08] text-[11px] font-mono text-zinc-400',
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 truncate">
          {isConnected ? (
            <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ) : backendAvailable === false ? (
            <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          )}
          <span className="truncate">
            {isConnected
              ? 'Live Broker Sync (WebSocket 101)'
              : backendAvailable === false
              ? 'Interactive Demo Store (Next.js Serverless Runtime)'
              : 'Checking Backend Telemetry…'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 tabular-nums">
        <span className="hidden sm:inline text-zinc-500">EPSG:4326 • 15m Haversine Dedup</span>
        <span className="hidden md:inline text-zinc-700">|</span>
        <span className="text-zinc-300">
          Updated {mounted ? lastUpdated.toLocaleTimeString([], { hour12: false }) : '--:--:--'}
        </span>
      </div>
    </footer>
  );
}
