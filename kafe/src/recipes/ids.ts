export function createId(): string {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `kafe-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
