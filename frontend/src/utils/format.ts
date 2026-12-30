import type { Direction } from '@/types/journal';

export const SIGNS: Record<Direction, string> = { in: '+ ', out: '− ', neutral: '' };

/** L'espace fine de fr-FR est presque invisible avec Manrope : espace insécable normale. */
export const formatNumber = (value: number) =>
  value
    .toLocaleString('fr-FR')
    .replace(/\u202f/g, '\u00a0')
    .replace('-', '−');
/** Avec son signe : « +700 », « −300 ». */
export const formatSigned = (value: number) => `${value > 0 ? '+' : ''}${formatNumber(value)}`;
export const formatAr = (value: number) => `${formatNumber(value)} Ar`;
/** AAAA-MM-JJ en JJ/MM/AAAA. */
export const formatDate = (date: string) => date.split('-').reverse().join('/');

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

/** « 5 sac », « 2,5 kg », ou vide. */
export const formatQuantity = (o: { quantity?: number | null; unit?: string | null }) =>
  [o.quantity?.toLocaleString('fr-FR'), o.unit].filter(Boolean).join(' ');

/** Heure de Madagascar, comme l'horloge du serveur. */
export const formatTime = (at: number) =>
  new Date(at).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Indian/Antananarivo',
  });
