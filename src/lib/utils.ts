import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { MOTIVATIONAL_THOUGHTS } from './constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTodayISO(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getDailyThought(dateStr = getTodayISO()): string {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) % 100000;
  }
  return MOTIVATIONAL_THOUGHTS[hash % MOTIVATIONAL_THOUGHTS.length];
}

export function getPastNDates(n: number, fromDate = new Date()): string[] {
  const dates: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(fromDate);
    d.setDate(d.getDate() - i);
    dates.push(getTodayISO(d));
  }
  return dates;
}

export function generateId(prefix = 'ego'): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
