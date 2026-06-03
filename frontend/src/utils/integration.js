export const deriveInitials = (value = '') => {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
};

export const getRoleTheme = (role = '') => {
  const normalized = String(role).toUpperCase();
  if (normalized.includes('TEACHER')) return 'emerald';
  if (normalized.includes('VOLUNTEER')) return 'fuchsia';
  if (normalized.includes('ADMIN')) return 'amber';
  return 'cyan';
};

export const normalizeUserStatus = (status = '') => String(status).toUpperCase();

export const isPastEvent = (dateString) => {
  if (!dateString) return false;
  return new Date(dateString) < new Date();
};

export const backendEventStatusToUi = (eventOrStatus) => {
  if (typeof eventOrStatus === 'object' && eventOrStatus !== null) {
    if (isPastEvent(eventOrStatus.date) || eventOrStatus.isPastEvent) return 'ENDED';
    const normalized = String(eventOrStatus.status || '').toUpperCase();
    if (normalized === 'VERIFIED') return 'ACTIVE';
    if (normalized === 'PENDING') return 'DRAFT';
    return 'DRAFT';
  }

  const normalized = String(eventOrStatus || '').toUpperCase();
  if (normalized === 'VERIFIED') return 'ACTIVE';
  if (normalized === 'PENDING') return 'DRAFT';
  return 'DRAFT';
};

export const uiEventStatusToBackend = (status = '') => {
  const normalized = String(status).toUpperCase();
  if (normalized === 'ACTIVE') return 'VERIFIED';
  if (normalized === 'DRAFT') return 'PENDING';
  if (normalized === 'ENDED') return 'VERIFIED';
  if (normalized === 'VERIFIED' || normalized === 'PENDING' || normalized === 'UNVERIFIED') {
    return normalized;
  }
  return 'PENDING';
};

export const isoToDatetimeLocal = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

export const datetimeLocalToIso = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString();
};

export const encodeEventMetadata = (metadata = {}) => {
  return JSON.stringify({
    capacity: metadata.capacity ?? '',
    registered: metadata.registered ?? 0,
    bounty: metadata.bounty ?? '',
    image: metadata.image ?? '',
    notes: metadata.notes ?? '',
    type: metadata.type ?? '',
    category: metadata.category ?? 'Technical',
    accent: metadata.accent ?? 'cyan',
  });
};

export const decodeEventMetadata = (description) => {
  const fallback = {
    capacity: '',
    registered: 0,
    bounty: '',
    image: '',
    notes: '',
    type: '',
    category: 'Technical',
    accent: 'cyan',
  };

  if (!description || typeof description !== 'string') {
    return fallback;
  }

  try {
    const parsed = JSON.parse(description);
    return {
      capacity: parsed.capacity ?? '',
      registered: parsed.registered ?? 0,
      bounty: parsed.bounty ?? '',
      image: parsed.image ?? '',
      notes: parsed.notes ?? '',
      type: parsed.type ?? '',
      category: parsed.category ?? 'Technical',
      accent: parsed.accent ?? 'cyan',
    };
  } catch {
    return {
      ...fallback,
      notes: description,
    };
  }
};
