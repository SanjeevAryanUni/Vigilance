'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldAlert,
  LayoutDashboard,
  BarChart3,
  Truck,
  ClipboardList,
  Smartphone,
  RefreshCw,
  Layers,
  Search,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import CitySelector from '@/components/CitySelector';
import type { BackendConnectionStatus } from '@/hooks/useDashboardData';

interface HeaderProps {
  activeVehicles?: number;
  isConnected?: boolean;
  backendAvailable?: boolean | null;
  backendStatus?: BackendConnectionStatus;
  onRefresh?: () => void;
  onTriggerDedup?: () => void;
  onOpenCommandPalette?: () => void;
  onCityChange?: (city: any) => void;
}

export default function Header({
  isConnected = false,
  backendAvailable = null,
  backendStatus = 'unreachable',
  onRefresh,
  onTriggerDedup,
  onOpenCommandPalette,
  onCityChange,
}: HeaderProps) {
  const pathname = usePathname();
  const [isDeduping, setIsDeduping] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenCommandPalette?.();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [onOpenCommandPalette]);

  const handleDedupClick = async () => {
    if (!onTriggerDedup || isDeduping) return;
    setIsDeduping(true);
    try {
      await onTriggerDedup();
    } finally {
      setTimeout(() => setIsDeduping(false), 600);
    }
  };

  const navLinks = [
    { href: '/', label: 'Overview', icon: LayoutDashboard },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/fleet', label: 'Fleet', icon: Truck },
    { href: '/work-orders', label: 'Work Orders', icon: ClipboardList },
    { href: '/capture', label: 'Dashcam', icon: Smartphone },
  ];

  const isLive = backendAvailable === true || isConnected;
  const isColdStarting = !isLive && backendStatus === 'cold-starting';

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-white/[0.08] bg-[#07090D]/90 backdrop-blur-xl px-3 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <Link href="/" className="flex items-center gap-2.5 group focus:outline-none">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center group-hover:border-amber-400/60 transition-colors">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-zinc-100">
                VIGILANCE
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/[0.08]">
                SIH26124
              </span>
            </div>
            <span className="hidden lg:block text-[10px] text-zinc-500 tracking-wide mt-0.5">
              Urban Road Telemetry
            </span>
          </div>
        </Link>

        {/* Primary Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-0.5 bg-white/[0.03] border border-white/[0.07] p-1 rounded-lg ml-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Right: Operational Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Accurate Telemetry Mode Pill */}
        <div
          className={cn(
            'hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-mono whitespace-nowrap',
            isLive
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : isColdStarting
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-white/[0.04] border-white/[0.08] text-zinc-300'
          )}
          title={
            isLive
              ? 'Connected to live FastAPI + PostGIS backend'
              : isColdStarting
              ? 'Attempting connection to configured backend'
              : 'Running standalone interactive demo telemetry (Next.js runtime)'
          }
        >
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full shrink-0',
              isLive ? 'bg-emerald-400' : isColdStarting ? 'bg-amber-400' : 'bg-amber-400'
            )}
          />
          <span>
            {isLive ? 'Live PostGIS' : isColdStarting ? 'Connecting…' : 'Interactive Demo'}
          </span>
        </div>

        {/* City Selector */}
        <CitySelector onCityChange={onCityChange} />

        {/* Command Palette Trigger */}
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-xs text-zinc-300 transition-colors cursor-pointer"
            title="Command Palette (Cmd+K)"
            aria-label="Open Command Palette"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden lg:inline text-zinc-300">Search</span>
            <kbd className="text-[10px] font-mono bg-white/[0.06] px-1.5 py-0.5 rounded text-zinc-400 border border-white/[0.08]">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Audit Summary Report */}
        <a
          href="/api/reports/pwd-summary"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-xs font-medium text-zinc-200 transition-colors"
          title="Open printable municipal audit report"
        >
          <FileText className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden 2xl:inline">Audit Report</span>
        </a>

        {/* Action Icon Buttons */}
        <div className="flex items-center gap-1">
          {onTriggerDedup && (
            <button
              type="button"
              onClick={handleDedupClick}
              disabled={isDeduping}
              className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-zinc-300 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              title="Run 15m Haversine spatial deduplication"
              aria-label="Run 15-meter spatial deduplication"
            >
              <Layers className={cn('w-3.5 h-3.5 text-amber-400', isDeduping && 'animate-spin')} />
            </button>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Refresh telemetry"
              aria-label="Refresh telemetry and cluster data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
