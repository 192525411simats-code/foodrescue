import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculates great-circle distance between two geographic coordinates in kilometers
 * using the Haversine formula
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

/**
 * Format currency or number
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

/**
 * Calculates remaining safe consumption time and returns structured countdown
 */
export function getExpiryCountdown(deadlineIso: string): {
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  isUrgent: boolean; // < 4 hours
  label: string;
  badgeColor: string;
} {
  const deadline = new Date(deadlineIso).getTime();
  const now = Date.now();
  const diffMs = deadline - now;

  if (diffMs <= 0) {
    return {
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
      isUrgent: false,
      label: 'Expired (Safety Window Passed)',
      badgeColor: 'bg-red-100 text-red-800 border-red-300'
    };
  }

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

  const isUrgent = hours < 4;
  let label = `${hours}h ${minutes}m remaining`;
  let badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';

  if (hours < 2) {
    label = `CRITICAL: ${hours}h ${minutes}m left!`;
    badgeColor = 'bg-red-100 text-red-800 border-red-300 animate-pulse';
  } else if (isUrgent) {
    label = `URGENT: ${hours}h ${minutes}m left`;
    badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
  }

  return {
    hours,
    minutes,
    seconds,
    isExpired: false,
    isUrgent,
    label,
    badgeColor
  };
}

/**
 * Format date time cleanly
 */
export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoString;
  }
}
