import { format, parseISO, isValid, formatDistanceToNow } from 'date-fns';

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return '—';
    return format(date, 'dd MMM yyyy');
  } catch {
    return '—';
  }
}

export function formatDateTime(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return '—';
    return format(date, 'dd MMM yyyy, hh:mm a');
  } catch {
    return '—';
  }
}

export function formatRelativeTime(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return '—';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '—';
  }
}

export function formatTime(timeString?: string | null): string {
  if (!timeString) return '—';
  try {
    // Expected time format "HH:mm:ss" or "HH:mm"
    const [hh, mm] = timeString.split(':');
    const hours = parseInt(hh, 10);
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    return `${formattedHours}:${mm} ${suffix}`;
  } catch {
    return timeString;
  }
}

export function getInitials(name?: string): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
