import { describe, expect, it } from 'vitest';
import { useScrollLock } from './useScrollLock.js';

describe('useScrollLock', () => {
  it('locks and restores body overflow', () => {
    document.body.style.overflow = 'auto';
    const { isLocked, lock, unlock } = useScrollLock();
    lock();
    expect(isLocked.value).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    unlock();
    expect(isLocked.value).toBe(false);
    expect(document.body.style.overflow).toBe('auto');
  });

  it('is idempotent', () => {
    const { lock, unlock } = useScrollLock();
    lock();
    lock();
    expect(document.body.style.overflow).toBe('hidden');
    unlock();
    unlock();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
