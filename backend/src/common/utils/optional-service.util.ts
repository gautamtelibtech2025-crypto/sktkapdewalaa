export function isMissingCredential(value: unknown): boolean {
  if (typeof value !== 'string') return true;

  const normalized = value.trim().toLowerCase();
  return (
    normalized.length === 0 ||
    normalized === 'undefined' ||
    normalized === 'null' ||
    normalized.startsWith('your-') ||
    normalized.startsWith('dummy')
  );
}

export function hasValidCredentials(values: unknown[]): boolean {
  return values.every(value => !isMissingCredential(value));
}
