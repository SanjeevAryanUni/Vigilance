'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  Zap,
  Wifi,
  HardDrive,
  Gauge,
  ChevronDown,
  ChevronUp,
  Server,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  TrendingDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type CockpitTab = 'quantization' | 'bandwidth' | 'bom';

export default function HardwareCockpit() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<CockpitTab>('quantization');
  const [transitHours, setTransitHours] = useState(1);

  // Bandwidth calculation: 5 Mbps video = 2.25 GB/hour, 200B MQTT at 1/10s = 36 KB/hour
  const rawVideoGB = (transitHours * 2.25).toFixed(2);
  const telemetryKB = (transitHours * 36).toFixed(0);
  const bandwidthSaved = '99.998%';

  return (
    <div className="bg-[#0D1017]/90 border border-white/[0.08] rounded-xl overflow-hidden transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      {/* Header Toggle */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full text-left px-3.5 py-2.5 bg-white/[0.02] flex items-center justify-between cursor-pointer border-b border-white/[0.08] hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-mono font-semibold text-xs tracking-wider text-zinc-100 flex items-center gap-2">
              <span className="truncate">EDGE AI BENCHMARKS</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/10 text-amber-300 border border-amber-500/30 font-mono font-medium shrink-0">
                INT8 ONNX
              </span>
            </h3>
            <p className="text-[10px] text-zinc-400 font-mono truncate">
              Quantization • Telemetry Savings • Unit BOM
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-amber-400 tabular-nums">
            <Zap className="w-3.5 h-3.5" />
            <span>41.7 ms</span>
          </div>
          <span aria-hidden="true" className="text-zinc-400">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="p-4 flex flex-col gap-3.5"
          >
            {/* Tab Controls */}
            <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-xl border border-white/10 text-xs font-mono">
              <button
                onClick={() => setActiveTab('quantization')}
                className={cn(
                  'flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition font-semibold text-[11px]',
                  activeTab === 'quantization'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>INT8 Quantization</span>
              </button>
              <button
                onClick={() => setActiveTab('bandwidth')}
                className={cn(
                  'flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition font-semibold text-[11px]',
                  activeTab === 'bandwidth'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Wifi className="w-3.5 h-3.5" />
                <span>Bandwidth Proof</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('bom')}
                className={cn(
                  'flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition font-semibold text-[11px] cursor-pointer',
                  activeTab === 'bom'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                <HardDrive className="w-3.5 h-3.5" />
                <span>Hardware BOM</span>
              </button>
            </div>

            {/* Tab 1: Quantization Benchmarks */}
            {activeTab === 'quantization' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col justify-between">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Inference Latency</span>
                  <div className="my-1.5 flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono text-amber-300">41.74 ms</span>
                    <span className="text-[10px] text-emerald-400 font-mono font-semibold">2.3× Speedup</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full w-[43%]" />
                  </div>
                  <span className="text-[9.5px] font-mono text-slate-400 mt-1.5">INT8 vs 96.0ms FP32 baseline</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col justify-between">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Binary Footprint</span>
                  <div className="my-1.5 flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono text-emerald-300">3.20 MB</span>
                    <span className="text-[10px] text-emerald-400 font-mono font-semibold">72.6% Reduced</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full w-[27%]" />
                  </div>
                  <span className="text-[9.5px] font-mono text-slate-400 mt-1.5">INT8 vs 11.70MB FP32 model</span>
                </div>
              </div>
            )}

            {/* Tab 2: Green Cellular Bandwidth Proof */}
            {activeTab === 'bandwidth' && (
              <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300 font-semibold">Fleet Transit Duration:</span>
                  <div className="flex items-center gap-1">
                    {[1, 4, 8, 24].map((hrs) => (
                      <button
                        key={hrs}
                        onClick={() => setTransitHours(hrs)}
                        className={cn(
                          'px-2 py-0.5 rounded text-[10.5px] font-mono transition',
                          transitHours === hrs
                            ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50'
                            : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                        )}
                      >
                        {hrs}h
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
                  <div className="p-2 rounded-lg bg-rose-950/30 border border-rose-500/30 text-rose-200">
                    <div className="text-[9.5px] text-rose-300 uppercase">Raw 1080p Video Stream</div>
                    <div className="text-base font-bold text-rose-400">{rawVideoGB} GB</div>
                    <div className="text-[9px] text-rose-300/80">Continuous 5 Mbps Uplink</div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-emerald-200">
                    <div className="text-[9.5px] text-emerald-300 uppercase">VIGILANCE Edge Telemetry</div>
                    <div className="text-base font-bold text-emerald-400">{telemetryKB} KB</div>
                    <div className="text-[9px] text-emerald-300/80">200-Byte JSON Telemetry</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Total Cellular Bandwidth Saved:</span>
                  </span>
                  <span className="font-bold text-xs">{bandwidthSaved}</span>
                </div>
              </div>
            )}

            {/* Tab 3: Unit BOM Specifications */}
            {activeTab === 'bom' && (
              <div className="flex flex-col gap-2 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-zinc-300" />
                    <div>
                      <div className="font-semibold text-slate-200 text-[11.5px]">Apple Silicon Dev Host</div>
                      <div className="text-[9.5px] text-slate-400">Benchmark Workstation</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-200 font-bold">24+ FPS</span>
                    <div className="text-[9px] text-emerald-400">ONNX Runtime</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-slate-200 text-[11.5px]">Raspberry Pi Zero 2W</div>
                      <div className="text-[9.5px] text-slate-400">Sub-₹3,000 Production BOM</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-emerald-300 font-bold">~2.5 FPS</span>
                    <div className="text-[9px] text-slate-400">3.3m @ 30km/h</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-semibold text-slate-200 text-[11.5px]">Android Smartphone / Termux</div>
                      <div className="text-[9.5px] text-slate-400">Zero-Procurement Option</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-amber-300 font-bold">~12 FPS</span>
                    <div className="text-[9px] text-emerald-400">85ms Mobile</div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
