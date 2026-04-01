export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatOptionalValue(value?: string | number | null) {
  if (value === undefined || value === null) {
    return '—';
  }

  if (typeof value === 'number') {
    return value.toString();
  }

  const normalizedValue = value.trim();
  return normalizedValue || '—';
}

export function formatTitleLabel(value?: string | null) {
  if (!value?.trim()) {
    return '—';
  }

  return value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
