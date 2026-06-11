import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TopBarProps {
  title?: string;
  back?: string;
  right?: React.ReactNode;
  className?: string;
  transparent?: boolean;
}

export function TopBar({ title, back, right, className, transparent }: TopBarProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex items-center justify-between h-14 px-4',
        !transparent && 'bg-white/95 backdrop-blur-sm border-b border-gray-100',
        className
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        {back && (
          <Link
            href={back}
            className="flex items-center justify-center w-9 h-9 rounded-xl hover:bg-gray-100 transition-colors -ml-1 flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </Link>
        )}
        {title && (
          <h1 className="font-bold text-gray-900 truncate">{title}</h1>
        )}
      </div>
      {right && <div className="flex items-center gap-2 flex-shrink-0">{right}</div>}
    </header>
  );
}
