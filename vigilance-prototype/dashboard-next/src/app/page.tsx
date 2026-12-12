'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useDashboardData } from '@/hooks/useDashboardData';
import Header from '@/components/Header';
import ConnectionStatus from '@/components/ConnectionStatus';
import KPICard from '@/components/KPICard';
import TelemetryFeed from '@/components/TelemetryFeed';
import ClusterTable from '@/components/ClusterTable';
import HardwareCockpit from '@/components/HardwareCockpit';
import CommandPalette from '@/components/manus/CommandPalette';
import CorridorDistressSpline from '@/components/charts/CorridorDistressSpline';
import RPIRadialGauge from '@/components/charts/RPIRadialGauge';
import IncidentFeed from '@/components/IncidentFeed';
import DetailDrawer from '@/components/DetailDrawer';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedLayout } from '@/components/AnimatedLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { getTrafficStats } from '@/lib/api';
import { Cluster } from '@/types/vigilance';
import { cn } from '@/lib/utils';
import {
  Activity,
  AlertOctagon,
  Camera,
  Columns,
  Layers,
  Layout,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Truck,
  X,
  Smartphone,
  BarChart3,
  ListOrdered,
  Calculator,
  Car,
  Users,
  ShieldAlert,
  Flame,
  Video,
  ChevronDown,
  Check,
} from 'lucide-react';

const WebGISMap = dynamic(() => import('@/components/WebGISMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-400 font-mono text-xs gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
      <span>Loading Chennai Spatial Grid (MapLibre GL)...</span>
    </div>
  ),
});

const EdgeCockpit3D = dynamic(() => import('@/components/EdgeCockpit3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-400 font-mono text-xs">
      Initializing 3D Transit Highway Telemetry...
    </div>
  ),
});

const VideoCameraGrid = dynamic(() => import('@/components/VideoCameraGrid'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-950 text-amber-400 font-mono text-xs">
      Connecting to Edge AI Dashcam Pipeline...
    </div>
  ),
});

type WorkstationMode = 'full-gis' | 'split-ops';
type SidebarTab = 'queue' | 'traffic' | 'analytics';

const MAP_LAYER_OPTIONS = [
  { key: 'mapboxDark', label: 'Mapbox Dark (HD)', badge: 'MAPBOX' },
  { key: 'mapboxSatellite', label: 'Mapbox Satellite (Maxar)', badge: 'SAT' },
  { key: 'mapboxNavigation', label: 'Mapbox Navigation', badge: 'NIGHT' },
  { key: 'esriDark', label: 'Dark Canvas (ESRI)', badge: 'ESRI' },
  { key: 'esriSatellite', label: 'World Imagery (ESRI)', badge: 'IMG' },
  { key: 'esriTopo', label: 'Topography (ESRI)', badge: 'TOPO' },
  { key: 'bhuvanSatellite', label: 'Bhuvan ISRO (India)', badge: '🇮🇳' },
  { key: 'osmStandard', label: 'OpenStreetMap', badge: 'OSM' },
  { key: 'cartoDark', label: 'World Street (ESRI)', badge: 'STREET' },
  { key: 'humanitarian', label: 'Humanitarian OSM', badge: 'HOT' },
];

export default function CommandCenterPage() {
  const {
    stats,
    clusters,
    detections,
    isConnected,
    backendAvailable,
    backendStatus,
    lastUpdated,
    refreshData,
    updateStatus,
    triggerDedup,
  } = useDashboardData();

  const [trafficStats, setTrafficStats] = useState({
    vehicles_today: 0,
    pedestrians_today: 0,
    average_density: 'LIVE',
    total_observations: 0,
  });

  useEffect(() => {
    getTrafficStats().then((data) => {
      if (data) {
        setTrafficStats({
          vehicles_today: data.vehicles_today ?? data.vehicles_24h ?? 0,
          pedestrians_today: data.pedestrians_today ?? data.pedestrians_24h ?? 0,
          average_density: (data.average_density || 'NORMAL').toUpperCase(),
          total_observations: data.total_observations ?? data.vehicles_24h ?? 0,
        });
      }
    });
  }, [lastUpdated]);

  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);

  useEffect(() => {
    const handleSelectCluster = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setSelectedCluster(customEvent.detail);
      }
    };
    window.addEventListener('vigilance:select_cluster', handleSelectCluster);
    return () => window.removeEventListener('vigilance:select_cluster', handleSelectCluster);
  }, []);

  const [showRPIModal, setShowRPIModal] = useState(false);
  const [showExecutiveBrief, setShowExecutiveBrief] = useState(false);
  const [showCockpitModal, setShowCockpitModal] = useState(false);
  const [showCameraGridModal, setShowCameraGridModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showExecutiveBrief) setShowExecutiveBrief(false);
      if (showRPIModal) setShowRPIModal(false);
      if (showCockpitModal) setShowCockpitModal(false);
      if (showCameraGridModal) setShowCameraGridModal(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [showExecutiveBrief, showRPIModal, showCockpitModal, showCameraGridModal]);
  const [workstationMode, setWorkstationMode] = useState<WorkstationMode>('full-gis');
  const [activeMapStyle, setActiveMapStyle] = useState<string>('esriDark');
  const [showLayerDropdown, setShowLayerDropdown] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('queue');
  const [mobileTab, setMobileTab] = useState<'map' | 'telemetry'>('map');
  const [toast, setToast] = useState<{ title: string; message: string; type?: 'success' | 'info' } | null>(null);

  const [selectedCity, setSelectedCity] = useState({
    key: 'chennai',
    name: 'Chennai',
    displayName: 'Chennai Arterial Grid',
    hospitals: 6,
    universities: 6,
    arterials: 8,
  });

  // Listen for tactical toast events
  useEffect(() => {
    const handleToast = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setToast(detail);
        setTimeout(() => setToast(null), 3500);
      }
    };
    window.addEventListener('vigilance:toast', handleToast);
    return () => window.removeEventListener('vigilance:toast', handleToast);
  }, []);

  const avgRpi =
    clusters.length > 0
      ? clusters.reduce((acc, c) => acc + c.rpi_score, 0) / clusters.length
      : 84.5;

  return (
    <AnimatedLayout>
      <div className="flex flex-col min-h-screen xl:h-screen w-full bg-[#07090D] text-zinc-100 overflow-x-hidden xl:overflow-hidden font-sans relative pb-16 md:pb-0">
      {/* 1. Master Header Bar */}
      <Header
        activeVehicles={stats.active_vehicles}
        isConnected={isConnected}
        backendAvailable={backendAvailable}
        backendStatus={backendStatus}
        onRefresh={refreshData}
        onTriggerDedup={triggerDedup}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        onCityChange={(city) => {
          setSelectedCity({
            key: city.key,
            name: city.display_name,
            displayName: `${city.display_name} Arterial Grid`,
            hospitals: city.pois?.filter((p: any) => p.type === 'hospital').length || 4,
            universities: city.pois?.filter((p: any) => p.type === 'school').length || 4,
            arterials: 8,
          });
        }}
      />

      {/* Mobile Tab Switcher Bar (visible only on mobile/tablet < xl) */}
      <div className="xl:hidden flex items-center bg-[#07090D] border-b border-white/[0.08] px-3 py-1.5 shrink-0 z-20">
        <div className="flex items-center gap-1 p-0.5 bg-white/[0.03] rounded-lg border border-white/[0.08] text-xs font-mono w-full">
          <button
            type="button"
            onClick={() => setMobileTab('map')}
            className={cn(
              'flex-1 py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition font-semibold cursor-pointer',
              mobileTab === 'map'
                ? 'bg-zinc-100 text-zinc-950 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            )}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>GIS Map &amp; Cockpit</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('telemetry')}
            className={cn(
              'flex-1 py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition font-semibold cursor-pointer',
              mobileTab === 'telemetry'
                ? 'bg-zinc-100 text-zinc-950 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            )}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Queue &amp; Stats</span>
          </button>
        </div>
      </div>

      {/* 2. Main Workstation Grid — viewport-locked on desktop, scrollable below xl */}
      <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-3 p-3 z-10 overflow-y-auto xl:overflow-hidden">
        {/* Left Sidebar: Executive KPIs + Tabbed Operations / Analytics */}
        <aside
          className={cn(
            'w-full xl:w-[410px] 2xl:w-[430px] flex flex-col gap-2.5 shrink-0 xl:h-full xl:min-h-0',
            mobileTab !== 'telemetry' && 'hidden xl:flex'
          )}
        >
          {/* Executive KPI 2x2 Metric Grid */}
          <div className="grid grid-cols-2 gap-2 shrink-0">
            <KPICard
              title="Total Ingests"
              value={stats.total_detections}
              subtitle="Fleet detections logged"
              icon={Activity}
              colorClass="text-zinc-100"
              spotlightColor="zinc"
            />
            <KPICard
              title="DBSCAN Clusters"
              value={stats.deduplicated_clusters}
              subtitle="15m spatial consensus"
              icon={Layers}
              colorClass="text-amber-400"
              spotlightColor="amber"
            />
            <KPICard
              title="Critical Hazards"
              value={stats.critical_severity}
              subtitle="D40 structural cavities"
              icon={AlertOctagon}
              colorClass="text-rose-400"
              spotlightColor="red"
            />
            <KPICard
              title="Active Fleet"
              value={stats.active_vehicles}
              subtitle="Monitored transit units"
              icon={Truck}
              colorClass="text-emerald-400"
              spotlightColor="emerald"
            />
          </div>

          {/* Traffic & Flow Summary Strip */}
          <div className="bg-[#0D1017]/90 border border-white/[0.08] rounded-xl p-2.5 flex items-center justify-between text-xs font-mono shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Car className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] text-zinc-400">Vehicles</div>
                <div className="font-semibold text-zinc-100 tabular-nums">{trafficStats.vehicles_today.toLocaleString()}</div>
              </div>
            </div>

            <div className="w-px h-6 bg-white/[0.08]" />

            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Users className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] text-zinc-400">Pedestrians</div>
                <div className="font-semibold text-zinc-100 tabular-nums">{trafficStats.pedestrians_today.toLocaleString()}</div>
              </div>
            </div>

            <div className="w-px h-6 bg-white/[0.08]" />

            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Flame className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] text-zinc-400">Density</div>
                <div className="font-semibold text-amber-400 text-[11px]">{trafficStats.average_density}</div>
              </div>
            </div>
          </div>

          {/* Sidebar View Tabs */}
          <div className="flex items-center p-1 bg-[#0D1017]/90 border border-white/[0.08] rounded-xl text-xs font-mono shrink-0 relative">
            {(
              [
                { id: 'queue', label: 'Queue', icon: ListOrdered },
                { id: 'traffic', label: 'ANPR Feed', icon: ShieldAlert },
                { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = sidebarTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSidebarTab(tab.id)}
                  className={cn(
                    'relative flex-1 py-1.5 px-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors font-semibold text-[11px] z-10',
                    isActive ? 'text-zinc-100' : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarTabPill"
                      className="absolute inset-0 rounded-lg shadow-xs border border-white/15 bg-white/[0.12] z-[-1]"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Sidebar Tab Content */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
          <AnimatePresence mode="wait">
            {sidebarTab === 'queue' && (
              <motion.div
                key="queue"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex flex-col gap-2.5 pb-2"
              >
                <HardwareCockpit />
                <ClusterTable
                  clusters={clusters}
                  onStatusChange={updateStatus}
                  onSelectCluster={(c) => setSelectedCluster(c)}
                  maxItems={10}
                />
                <TelemetryFeed detections={detections} maxItems={8} />
              </motion.div>
            )}

            {sidebarTab === 'traffic' && (
              <motion.div
                key="traffic"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex flex-col gap-2.5"
              >
                <IncidentFeed />
              </motion.div>
            )}

            {sidebarTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex flex-col gap-2.5"
              >
                {/* Corridor Distress Spline */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-3.5 flex flex-col shadow-[0_8px_32px_0_rgba(0,0,0,0.37),inset_0_1px_0_0_rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between pb-2 mb-1 border-b border-white/10 font-mono text-xs">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-slate-200">
                      <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                      <span>Corridor Distress Velocity</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold bg-white/[0.05] px-1.5 py-0.5 rounded border border-white/10">24H TIMELINE</span>
                  </div>
                  <CorridorDistressSpline potholesCount={stats.potholes} cracksCount={stats.cracks} />
                </div>

                {/* RPI Concentric Radial Formula Breakdown */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-3.5 flex flex-col shadow-[0_8px_32px_0_rgba(0,0,0,0.37),inset_0_1px_0_0_rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between pb-1 border-b border-white/10 font-mono text-xs">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-slate-200">
                      <Calculator className="w-3.5 h-3.5 text-amber-400" />
                      <span>RPI Multi-Factor Breakdown</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono bg-white/[0.05] px-1.5 py-0.5 rounded border border-white/10">4-WEIGHT FORMULA</span>
                  </div>
                  <RPIRadialGauge rpiScore={avgRpi} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </aside>

        {/* Center/Right: WebGIS Map Canvas & Unified Workstation Area */}
        <main
          className={cn(
            'flex-1 min-w-0 flex flex-col rounded-xl overflow-hidden border border-white/[0.08] bg-[#0D1017] xl:h-full xl:min-h-0 relative shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
            mobileTab !== 'map' && 'hidden xl:flex'
          )}
        >
          {/* Single-Row Unified Map Control Ribbon */}
          <div className="bg-[#090C12] border-b border-white/[0.08] px-2.5 py-1.5 flex items-center justify-between gap-2 shrink-0 z-30 overflow-visible flex-nowrap whitespace-nowrap relative">
            {/* Left Section: Region Title & View Mode Tabs */}
            <div className="flex items-center gap-1.5 shrink-0 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-zinc-200 bg-white/[0.05] px-2 py-1 rounded-lg border border-white/[0.08]">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{selectedCity.name}</span>
                <span className="text-zinc-600 hidden 2xl:inline">•</span>
                <span className="text-[10px] text-zinc-400 font-normal hidden 2xl:inline">EPSG:4326</span>
              </div>

              {/* Workstation Mode Switcher */}
              <div className="hidden xl:flex items-center bg-white/[0.04] border border-white/[0.08] p-0.5 rounded-lg text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setWorkstationMode('full-gis')}
                  className={cn(
                    'flex items-center gap-1 px-2 py-0.5 rounded-md transition-colors cursor-pointer',
                    workstationMode === 'full-gis'
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  )}
                >
                  <Layout className="w-3 h-3" />
                  <span>Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkstationMode('split-ops')}
                  className={cn(
                    'flex items-center gap-1 px-2 py-0.5 rounded-md transition-colors cursor-pointer',
                    workstationMode === 'split-ops'
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  )}
                >
                  <Columns className="w-3 h-3" />
                  <span>Split</span>
                </button>
              </div>
            </div>

            {/* Center Section: Compact Map Layer Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLayerDropdown((prev) => !prev)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-white/[0.06] hover:bg-white/[0.10] border border-white/10 hover:border-amber-500/40 rounded-lg text-xs font-mono text-slate-200 transition-all shadow-xs cursor-pointer active:scale-95"
                title="Select Map Basemap Layer"
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold text-[11px]">
                  {MAP_LAYER_OPTIONS.find((l) => l.key === activeMapStyle)?.label || 'Map Layer'}
                </span>
                <ChevronDown className={cn('w-3 h-3 text-slate-400 transition-transform duration-150', showLayerDropdown && 'rotate-180')} />
              </button>

              {showLayerDropdown && (
                <>
                  {/* Click-away backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowLayerDropdown(false)}
                  />
                  <div
                    className="absolute top-full mt-1.5 left-0 w-64 bg-slate-950/98 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 max-h-80 overflow-y-auto custom-scrollbar"
                  >
                    <div className="px-2.5 py-1 text-[9.5px] font-mono text-slate-400 uppercase tracking-widest border-b border-white/10 mb-1 flex items-center justify-between">
                      <span>BASEMAP TELEMETRY LAYERS</span>
                      <span className="text-[9px] text-amber-400 font-semibold">{MAP_LAYER_OPTIONS.length} MAPS</span>
                    </div>
                    <div className="space-y-0.5">
                      {MAP_LAYER_OPTIONS.map((layer) => {
                        const isSelected = activeMapStyle === layer.key;
                        return (
                          <button
                            key={layer.key}
                            type="button"
                            onClick={() => {
                              setActiveMapStyle(layer.key);
                              setShowLayerDropdown(false);
                            }}
                            className={cn(
                              'w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs font-mono transition-colors cursor-pointer',
                              isSelected
                                ? 'bg-amber-500/15 text-amber-300 font-bold border border-amber-500/30'
                                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                            )}
                          >
                            <span className="flex items-center gap-2">
                              <span className="text-[9.5px] text-slate-400 font-semibold px-1 py-0.5 rounded bg-white/[0.05] border border-white/10 min-w-10 text-center">
                                {layer.badge}
                              </span>
                              <span className="truncate">{layer.label}</span>
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 ml-1.5" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/capture"
                className="bg-zinc-100 hover:bg-white text-zinc-950 px-2 py-1 rounded-lg flex items-center gap-1 text-[11px] font-mono transition-colors font-semibold"
                title="Launch phone camera windshield dashcam"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Dashcam</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowCameraGridModal(true)}
                className="bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 px-2 py-1 rounded-lg flex items-center gap-1 text-[11px] font-mono transition-colors font-semibold cursor-pointer"
                title="View Edge AI Multi-Model Dashcam Stream"
              >
                <Video className="w-3.5 h-3.5 text-amber-400" />
                <span>Live Cam</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCockpitModal(true)}
                className="bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-zinc-200 px-2 py-1 rounded-lg flex items-center gap-1 text-[11px] font-mono transition-colors cursor-pointer"
                title="View 3D highway edge cockpit simulation"
              >
                <Camera className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden sm:inline">3D View</span>
              </button>

              <button
                type="button"
                onClick={() => setShowExecutiveBrief(!showExecutiveBrief)}
                className="bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-zinc-200 px-2 py-1 rounded-lg flex items-center gap-1 text-[11px] font-mono transition-colors hidden sm:flex cursor-pointer"
                title="View SIH26124 System Architecture Brief"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Brief</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRPIModal(!showRPIModal)}
                className="bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-zinc-200 px-2 py-1 rounded-lg flex items-center gap-1 text-[11px] font-mono transition-colors hidden md:flex cursor-pointer"
                title="View Road Priority Index scoring formula"
              >
                <Calculator className="w-3 h-3 text-amber-400" />
                <span>RPI</span>
              </button>
            </div>
          </div>

          {/* Map & Cockpit Viewport — definite bounds on all viewports including < xl and Safari */}
          <div className="relative flex-1 w-full min-h-[520px] xl:min-h-0 overflow-hidden">
            <div className="absolute inset-0 flex overflow-hidden">
              {workstationMode === 'split-ops' && (
                <div className="w-1/2 h-full border-r border-white/10 p-2 relative bg-slate-950/80">
                  <div className="absolute top-2 left-3 z-10 text-[10px] font-mono text-slate-300 font-bold flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-md shadow-xs">
                    <Camera className="w-3 h-3 text-amber-400" />
                    <span>3D WINDSHIELD HUD</span>
                  </div>
                  <ErrorBoundary fallbackTitle="3D Windshield Cockpit Error">
                    <EdgeCockpit3D
                      vehicleId="BUS-TN01-1042"
                      roadName="GST Road (NH-32)"
                    />
                  </ErrorBoundary>
                </div>
              )}

              <div className={`${workstationMode === 'split-ops' ? 'w-1/2' : 'w-full'} h-full relative`}>
                <ErrorBoundary fallbackTitle="GIS Map Canvas Error">
                  <WebGISMap
                    clusters={clusters}
                    onStatusChange={updateStatus}
                    selectedClusterId={selectedCluster?.id}
                    activeMapStyle={activeMapStyle}
                    onMapStyleChange={setActiveMapStyle}
                  />
                </ErrorBoundary>
              </div>
            </div>

            {/* Bottom Map Legend */}
            <div className="absolute bottom-3 left-3 z-10 pointer-events-none flex items-center gap-2">
              <div className="bg-[#090C12]/90 backdrop-blur-md border border-white/[0.1] px-3 py-1.5 rounded-lg flex items-center gap-3 text-xs font-mono pointer-events-auto shadow-lg">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-[10.5px] text-zinc-200 font-medium">Critical (D40)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="text-[10.5px] text-zinc-200 font-medium">Alligator Crack (D20)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-zinc-400" />
                  <span className="text-[10.5px] text-zinc-200 font-medium">Linear (D00/D10)</span>
                </div>
                <div className="hidden sm:flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10.5px] text-zinc-200 font-medium">Resolved</span>
                </div>
              </div>

              <div className="hidden 2xl:flex items-center gap-2 bg-[#090C12]/90 backdrop-blur-md border border-white/[0.1] px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono text-zinc-300 pointer-events-auto shadow-lg tabular-nums">
                <span>Hospitals: {selectedCity.hospitals}</span>
                <span className="text-zinc-600">•</span>
                <span>Universities: {selectedCity.universities}</span>
                <span className="text-zinc-600">•</span>
                <span>Arterials: 8</span>
              </div>
            </div>
          </div>

          {/* Modals & Overlays wrapped in AnimatePresence */}
          <AnimatePresence>
            {/* 3D Edge Cockpit Modal Overlay */}
            {showCockpitModal && (
              <motion.div
                key="cockpitModal"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-4 z-30 flex flex-col bg-slate-950/80 backdrop-blur-3xl rounded-2xl border border-white/15 shadow-[0_25px_60px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.15)] overflow-hidden"
              >
                <div className="flex-1 w-full h-full relative">
                  <EdgeCockpit3D
                    vehicleId="BUS-TN01-1042"
                    roadName="GST Road, Tambaram (NH-32)"
                    onClose={() => setShowCockpitModal(false)}
                  />
                </div>
              </motion.div>
            )}

            {/* Live Edge Video Camera Grid Modal Overlay */}
            {showCameraGridModal && (
              <motion.div
                key="cameraGridModal"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-4 z-30 flex flex-col bg-slate-950/90 backdrop-blur-3xl rounded-2xl border border-white/15 shadow-[0_25px_60px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.15)] overflow-hidden"
              >
                <div className="flex-1 w-full h-full relative p-2 flex items-center justify-center">
                  <VideoCameraGrid
                    isModal
                    onClose={() => setShowCameraGridModal(false)}
                  />
                </div>
              </motion.div>
            )}

            {/* SIH Architecture Brief Modal */}
            {showExecutiveBrief && (
              <motion.div
                key="executiveBriefModal"
                role="dialog"
                aria-modal="true"
                aria-label="System Architecture Brief"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="absolute inset-x-6 top-8 bottom-8 z-30 bg-[#0B0E14]/95 backdrop-blur-2xl border border-white/[0.12] rounded-2xl p-6 shadow-2xl overflow-y-auto custom-scrollbar font-mono text-xs flex flex-col justify-between overscroll-contain"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-amber-400" />
                      <span className="text-sm font-bold text-zinc-100">
                        VIGILANCE • SIH26124 SYSTEM ARCHITECTURE BRIEF
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowExecutiveBrief(false)}
                      aria-label="Close Architecture Brief"
                      className="p-1.5 rounded-lg hover:bg-white/[0.08] text-zinc-400 hover:text-zinc-100 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                    <div className="bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xs">
                      <h4 className="font-bold text-amber-400 mb-1.5">Problem Context</h4>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Municipal corporations lose ₹2.5L Cr annually to undetected road distress. VIGILANCE converts existing public transit bus fleets into continuous 5Hz edge AI perception units.
                      </p>
                    </div>
                    <div className="bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xs">
                      <h4 className="font-bold text-emerald-400 mb-1.5">Hardware Efficiency</h4>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Runs INT8 quantized YOLOv8-Nano on Raspberry Pi Zero 2W (BOM: ₹2,950/bus) or driver Android smartphones via Termux at zero added hardware cost.
                      </p>
                    </div>
                    <div className="bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xs">
                      <h4 className="font-bold text-amber-400 mb-1.5">DBSCAN Spatial Consensus</h4>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Multiple bus passes across corridors are merged within a 15m radius via great-circle haversine clustering to eradicate false positives.
                      </p>
                    </div>
                    <div className="bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xs">
                      <h4 className="font-bold text-rose-400 mb-1.5">Automated SLA Dispatch</h4>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Clusters calculate RPI and automatically dispatch work orders to responsible road contractors with 24h/48h resolution SLA countdowns.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex justify-between items-center text-slate-400 text-[10px]">
                  <span>VIGILANCE SIH 2026 • SRM Institute of Science and Technology</span>
                  <button
                    onClick={() => setShowExecutiveBrief(false)}
                    className="px-4 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded-xl border border-zinc-200 shadow-xs transition"
                  >
                    Close Brief
                  </button>
                </div>
              </motion.div>
            )}

            {/* RPI Formula Modal */}
            {showRPIModal && (
              <motion.div
                key="rpiModal"
                role="dialog"
                aria-modal="true"
                aria-label="Road Priority Index Formula"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="absolute inset-x-8 top-12 bottom-12 z-30 bg-[#0B0E14]/95 backdrop-blur-2xl border border-white/[0.12] rounded-2xl p-6 shadow-2xl overflow-y-auto custom-scrollbar font-mono text-xs flex flex-col justify-between overscroll-contain"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-amber-400" />
                      <span className="text-sm font-bold text-slate-100">
                        ROAD PRIORITY INDEX (RPI) FORMULATION SPECIFICATION
                      </span>
                    </div>
                    <button
                      onClick={() => setShowRPIModal(false)}
                      className="p-1 rounded-lg hover:bg-white/[0.08] text-slate-400 hover:text-slate-100 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="my-4 bg-slate-900/50 backdrop-blur-md border border-white/10 p-4 rounded-xl font-mono text-slate-200">
                    <div className="text-amber-400 font-bold mb-2">RPI Formula:</div>
                    <div className="p-3 bg-slate-950/70 rounded-lg border border-white/10 text-xs shadow-inner">
                      RPI = (Severity × 0.40) + (Density × 0.25) + (Hierarchy × 0.20) + (POI Proximity × 0.15)
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3 text-[11px] text-slate-400">
                      <div>• <b>Severity (40%):</b> D40 Pothole = 1.0, D20 Alligator = 0.8, D00 Crack = 0.5</div>
                      <div>• <b>Density (25%):</b> Fleet passes / 10 (capped at 1.0)</div>
                      <div>• <b>Hierarchy (20%):</b> NH/Expressway = 1.0, Arterial = 0.8, Local = 0.4</div>
                      <div>• <b>POI Proximity (15%):</b> &lt;500m to Hospital/School = 1.0, &lt;1km = 0.7</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex justify-end">
                  <button
                    onClick={() => setShowRPIModal(false)}
                    className="px-4 py-1.5 bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 font-bold rounded-xl border border-white/15 backdrop-blur-md transition shadow-xs"
                  >
                    Dismiss
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

        {/* 4. Command Palette Dialog */}
        <CommandPalette
          isOpen={showCommandPalette}
          onClose={() => setShowCommandPalette(false)}
          onTriggerDedup={triggerDedup}
          onRefreshData={refreshData}
          onOpenCockpit={() => setShowCockpitModal(true)}
        />

        {/* 5. Slide-Out Cluster Detail & IRC Audit Drawer */}
        <DetailDrawer
          cluster={selectedCluster}
          isOpen={!!selectedCluster}
          onClose={() => setSelectedCluster(null)}
          onStatusChange={updateStatus}
          onFlyTo={(lat, lon) => {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('vigilance:fly_to', { detail: { lat, lon } }));
            }
          }}
        />

        {/* Tactical Toast Notification HUD */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed bottom-12 right-5 z-50 flex items-center gap-3 p-3 rounded-xl bg-[#0D1017]/95 backdrop-blur-xl border border-amber-500/35 shadow-xl font-mono text-xs max-w-sm pointer-events-auto"
            >
              <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 shrink-0">
                <Check className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-zinc-100">{toast.title}</div>
                <div className="text-[11px] text-zinc-400">{toast.message}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <ConnectionStatus
          isConnected={isConnected}
          backendAvailable={backendAvailable}
          lastUpdated={lastUpdated}
          className="hidden xl:flex shrink-0"
        />
      </div>
    </AnimatedLayout>
  );
}
