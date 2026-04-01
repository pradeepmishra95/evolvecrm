import {
  differenceInCalendarDays,
  format,
  formatDistanceToNow,
  isToday,
  isValid,
  isYesterday,
  parseISO,
} from 'date-fns';

function parseDateValue(value: string) {
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : new Date(value);
}

export function formatDateLabel(value: string, pattern = 'dd MMM yyyy') {
  return format(parseDateValue(value), pattern);
}

export function formatTimeLabel(value: string, pattern = 'hh:mm a') {
  return format(parseDateValue(value), pattern);
}

export function formatDateTimeLabel(
  value: string,
  pattern = 'dd MMM yyyy, hh:mm a'
) {
  return format(parseDateValue(value), pattern);
}

export function formatRelativeTimeLabel(value: string) {
  return formatDistanceToNow(parseDateValue(value), { addSuffix: true });
}

export function formatCompactDateTimeLabel(value: string) {
  const parsed = parseDateValue(value);

  if (isToday(parsed)) {
    return format(parsed, 'hh:mm a');
  }

  if (isYesterday(parsed)) {
    return 'Yesterday';
  }

  return format(parsed, 'dd MMM');
}

export function getDaysFromToday(value: string) {
  return differenceInCalendarDays(parseDateValue(value), new Date());
}
