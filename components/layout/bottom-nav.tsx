'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Plus, BarChart3, Users, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
  { href: '/rooms', label: 'Rooms', icon: Users },
  { href: '/settings', label: 'Account', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-sm border-t border-gray-100 safe-bottom z-40">
      <div className="max-w-lg mx-auto flex items-end justify-around px-4 h-16">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-0.5 py-2 min-w-[56px]',
                isActive ? 'text-brand-700' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}

        {/* Centre action button */}
        <div className="flex flex-col items-center gap-0.5 -mt-5">
          <Link
            href="/study/new"
            className="w-14 h-14 rounded-2xl bg-brand-700 flex items-center justify-center shadow-lg shadow-brand-700/30 hover:bg-brand-800 active:scale-95 transition-all"
            aria-label="New study set"
          >
            <Plus className="w-6 h-6 text-white" />
          </Link>
          <span className="text-[10px] font-medium text-gray-400 mt-0.5">Study</span>
        </div>

        {/* no spacer needed — 4 items + centre button = 5 slots */}
      </div>
    </nav>
  );
}
