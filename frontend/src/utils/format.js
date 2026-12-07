const LOCALE = 'fr-FR';

/** Format an ISO date or datetime string (YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS) to French long date. */
export function formatDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('T')[0].split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Format an ISO datetime string to French date + time. */
export function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '';
  return new Date(isoDateTime).toLocaleString(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Format a weight in kg, e.g. "1 234,5 kg". */
export function formatKg(value) {
  if (value == null) return '';
  return (
    Number(value).toLocaleString(LOCALE, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }) + '\u00A0kg'
  );
}

/** Format a ratio (0–1) or percentage (0–100) as French percent. */
export function formatPercent(value) {
  if (value == null) return '';
  const ratio = value > 1 ? value / 100 : value;
  return ratio.toLocaleString(LOCALE, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
}

/** Returns today's date as an ISO string YYYY-MM-DD. */
export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
