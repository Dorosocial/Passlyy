import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  size?: 'sm' | 'md';
}

export function Progress({ value, max = 100, className, barClassName, size = 'md' }: ProgressProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      className={cn(
        'w-full bg-gray-100 rounded-full overflow-hidden',
        size === 'sm' ? 'h-1.5' : 'h-2',
        className
      )}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemax={max}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-500', barClassName ?? 'bg-brand-600')}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
