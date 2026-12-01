import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value) + ' COP';
};

export const parseFormattedNumber = (value: string) => {
  return parseInt(value.replace(/\D/g, ''), 10) || 0;
};

export const formatLiveNumber = (value: string) => {
  const num = value.replace(/\D/g, '');
  if (!num) return '';
  return new Intl.NumberFormat('es-CO').format(parseInt(num, 10));
};
