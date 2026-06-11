import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function truncate(str: string, length: number) {
  if (str.length <= length) return str;
  return str.slice(0, length) + '…';
}

export function scoreToReadiness(score: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((score / total) * 100);
}

export function getReadinessLabel(percent: number): string {
  if (percent >= 90) return 'Exam Ready';
  if (percent >= 75) return 'Almost There';
  if (percent >= 50) return 'Making Progress';
  if (percent >= 25) return 'Getting Started';
  return 'Just Beginning';
}

export function getReadinessColor(percent: number): string {
  if (percent >= 75) return 'text-emerald-600';
  if (percent >= 50) return 'text-amber-600';
  return 'text-red-500';
}

export function getReadinessBg(percent: number): string {
  if (percent >= 75) return 'bg-emerald-500';
  if (percent >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
}

export function sourceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    text: 'Pasted text',
    file: 'File upload',
    camera: 'Camera capture',
    topic: 'Topic search',
  };
  return labels[type] ?? type;
}
