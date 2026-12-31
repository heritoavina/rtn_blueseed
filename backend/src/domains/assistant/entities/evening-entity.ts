const back = (date: string, days: number) =>
  new Date(Date.parse(date) - days * 86_400_000).toISOString().slice(0, 10);

/** Date visée par une demande de « point du soir », ou `null` si ce n'en est pas une. */
export function eveningDate(message: string, today: string): string | null {
  if (!/point du (soir|jour)/i.test(message)) return null;
  const written = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/.exec(message);
  if (written) {
    const [, day, month, year = today.slice(0, 4)] = written;
    const date = `${year}-${month!.padStart(2, '0')}-${day!.padStart(2, '0')}`;
    const time = Date.parse(date);
    if (!Number.isNaN(time) && back(date, 0) === date) return date;
  }
  if (/avant[- ]hier/i.test(message)) return back(today, 2);
  return /\bhier\b/i.test(message) ? back(today, 1) : today;
}
