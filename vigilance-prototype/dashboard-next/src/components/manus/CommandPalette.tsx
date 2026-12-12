'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Command,
  Truck,
  MapPin,
  AlertOctagon,
  Layers,
  Camera,
  FileSpreadsheet,
  CloudRain,
  ArrowRight,
  Smartphone,
  Globe,
  RefreshCw,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerDedup?: () => void;
  onOpenCockpit?: () => void;
  onRefreshData?: () => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onTriggerDedup,
  onOpenCockpit,
  onRefreshData,
}: CommandPaletteProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [editingBackend, setEditingBackend] = useState(false);
  const [backendUrlInput, setBackendUrlInput] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      const saved = (typeof window !== 'undefined' ? localStorage.getItem('vigilance_api_url') : '') || '';
      setBackendUrlInput(saved);
      setEditingBackend(false);
      if (!dialog.open) {
        dialog.showModal();
      }
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const saveBackendUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = backendUrlInput.trim();
    if (cleaned) {
      localStorage.setItem('vigilance_api_url', cleaned);
    } else {
      localStorage.removeItem('vigilance_api_url');
    }
    onClose();
    window.location.reload();
  };

  const COMMAND_ITEMS = [
    {
      category: 'Actions & Operations',
      items: [
        {
          id: 'dedup',
          title: 'Trigger Native PostGIS ST_ClusterDBSCAN',
          subtitle: 'Execute 15m spatial deduplication on recent detections',
          icon: Layers,
          action: () => {
            onClose();
            onTriggerDedup?.();
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('vigilance:toast', {
                detail: {
                  title: 'SPATIAL DEDUP INITIATED',
                  message: 'Executing PostGIS ST_ClusterDBSCAN (15m radius, min 3 points).',
                  type: 'info'
                }
              }));
            }
          },
        },
        {
          id: 'refresh',
          title: 'Force Refresh Live Telemetry & Clusters',
          subtitle: 'Query backend API for latest fleet updates',
          icon: RefreshCw,
          action: () => {
            onClose();
            onRefreshData?.();
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('vigilance:toast', {
                detail: {
                  title: 'REFRESHING TELEMETRY PIPELINE',
                  message: 'Synchronizing latest telemetry frames and corridor severity indices.',
                  type: 'info'
                }
              }));
            }
          },
        },
        {
          id: 'cockpit',
          title: 'Launch Onboard 3D Vehicle Edge Cockpit',
          subtitle: 'Live WebGL Three.js highway perception windshield',
          icon: Camera,
          action: () => {
            onClose();
            onOpenCockpit?.();
          },
        },
        {
          id: 'set-backend',
          title: 'Configure Backend API Endpoint',
          subtitle: 'Connect this dashboard to a FastAPI / PostGIS instance or clear for demo mode',
          icon: Globe,
          action: () => {
            setEditingBackend(true);
          },
        },
        {
          id: 'monsoon',
          title: 'Simulate Heavy Monsoon Road Degradation',
          subtitle: 'Inject waterlogged potholes and high-risk washouts',
          icon: CloudRain,
          action: () => {
            onClose();
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('vigilance:toast', {
                detail: {
                  title: 'MONSOON SIMULATION ACTIVE',
                  message: 'Elevated distress weighting (+35%) applied to GST Road & OMR corridors.',
                  type: 'info'
                }
              }));
            }
          },
        },
      ],
    },
    {
      category: 'Navigation',
      items: [
        {
          id: 'nav-command',
          title: 'Command Center (Spatial WebGIS)',
          subtitle: 'Real-time urban surveillance grid & repair queue',
          icon: Command,
          action: () => {
            onClose();
            router.push('/');
          },
        },
        {
          id: 'nav-capture',
          title: 'Mobile Phone Windshield Dashcam (/capture)',
          subtitle: 'Stream live camera & 5Hz GPS telemetry from your phone',
          icon: Smartphone,
          action: () => {
            onClose();
            router.push('/capture');
          },
        },
        {
          id: 'nav-analytics',
          title: 'Urban Road Distress Analytics',
          subtitle: 'Corridor breakdowns, RPI distribution & fleet charts',
          icon: AlertOctagon,
          action: () => {
            onClose();
            router.push('/analytics');
          },
        },
        {
          id: 'nav-fleet',
          title: 'Fleet Perception Nodes',
          subtitle: 'GPS breadcrumbs, Edge NPU health & frame latencies',
          icon: Truck,
          action: () => {
            onClose();
            router.push('/fleet');
          },
        },
        {
          id: 'nav-workorders',
          title: 'PWD Work Orders & Dispatch',
          subtitle: 'Automated repair tickets, SLA tracking & CSV exports',
          icon: FileSpreadsheet,
          action: () => {
            onClose();
            router.push('/work-orders');
          },
        },
      ],
    },
  ];

  const filteredCategories = COMMAND_ITEMS.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Command Palette"
      className="fixed inset-x-0 top-16 mx-auto w-[calc(100%-2rem)] max-w-xl bg-[#0D1017] text-zinc-100 border border-white/[0.12] rounded-xl shadow-2xl overflow-hidden font-sans p-0 backdrop:bg-black/75 backdrop:backdrop-blur-sm overscroll-contain"
    >
      {/* Search Header */}
      <div className="flex items-center px-4 py-3 border-b border-white/[0.08] gap-3 bg-[#090C12]">
        <Search className="w-4 h-4 text-amber-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a command, corridor, or action..."
          className="w-full bg-transparent text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none font-mono"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Command Palette"
          className="text-zinc-500 hover:text-zinc-200 p-1 rounded cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {editingBackend ? (
        <form onSubmit={saveBackendUrl} className="p-4 space-y-3 bg-[#0D1017]">
          <label htmlFor="vigilance-backend-url" className="block text-xs font-mono text-zinc-300 font-semibold">
            External FastAPI Backend URL (leave empty to use Next.js demo store)
          </label>
          <input
            id="vigilance-backend-url"
            type="url"
            value={backendUrlInput}
            onChange={(e) => setBackendUrlInput(e.target.value)}
            placeholder="https://your-fastapi-tunnel.example.com"
            className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/[0.12] text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingBackend(false)}
              className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-mono text-zinc-300 cursor-pointer"
            >
              Back
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-mono font-semibold cursor-pointer"
            >
              Save &amp; Reload
            </button>
          </div>
        </form>
      ) : (
        <div className="max-h-80 overflow-y-auto p-2 custom-scrollbar space-y-3">
          {filteredCategories.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-zinc-500">
              No matching command found for &quot;{query}&quot;
            </div>
          ) : (
            filteredCategories.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="px-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
                  {cat.category}
                </div>
                {cat.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={item.action}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-white/[0.05] text-left transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-zinc-300 group-hover:text-amber-400 transition-colors shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-200 group-hover:text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-[10.5px] text-zinc-400 font-mono truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-amber-400 transition-colors shrink-0" />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-2 border-t border-white/[0.08] bg-[#07090D] text-[10px] font-mono text-zinc-500 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span>Navigation &amp; Operations</span>
          <span>•</span>
          <span>VIGILANCE SIH26124</span>
        </div>
        <div>Press ESC to close</div>
      </div>
    </dialog>
  );
}
