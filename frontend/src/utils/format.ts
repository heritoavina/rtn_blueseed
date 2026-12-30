import type { Direction } from '@/types/journal';

export const SIGNS: Record<Direction, string> = { in: '+ ', out: '− ', neutral: '' };

/** L'espace fine de fr-FR est presque invisible avec Manrope : espace insécable normale. */
export const formatNumber = (value: number) =>
  value.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
export const formatAr = (value: number) => `${formatNumber(value)} Ar`;
/** AAAA-MM-JJ en JJ/MM/AAAA. */
export const formatDate = (date: string) => date.split('-').reverse().join('/');

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
