'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BarChart3, Truck, ClipboardList, Smartphone, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname === '/capture') return null;

  const items = [
    { href: '/', label: 'Overview', icon: LayoutDashboard },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/capture', label: 'Dashcam', icon: Smartphone, highlight: true },
    { href: '/fleet', label: 'Fleet', icon: Truck },
    { href: '/work-orders', label: 'Orders', icon: ClipboardList },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#07090D]/95 backdrop-blur-xl border-t border-white/[0.08] px-2 py-1.5 flex items-center justify-around shadow-2xl"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        if (item.highlight) {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center gap-0.5 -mt-5 group"
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 p-0.5 shadow-lg shadow-amber-500/20 group-active:scale-95 transition-transform flex items-center justify-center">
                <div className="w-full h-full bg-[#07090D] rounded-full flex items-center justify-center">
                  <Camera className="w-4 h-4 text-amber-400" />
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold text-amber-300 tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg transition-colors',
              isActive
                ? 'text-amber-400 font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            )}
          >
            <Icon className={cn('w-4 h-4', isActive ? 'text-amber-400' : 'text-zinc-400')} />
            <span className="text-[10px] font-mono">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
