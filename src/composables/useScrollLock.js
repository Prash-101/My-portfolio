import { getCurrentInstance, onBeforeUnmount, ref } from 'vue';

/**
 * useScrollLock — freezes page scroll while a case-study box is expanded.
 *
 * The expanded box scrolls internally (`overflow-y: auto` +
 * `overscroll-behavior: contain`); this lock is the second line of
 * defence so wheel/touch can never chain through to the background
 * layer. The previous body overflow is restored exactly on unlock.
 */
export function useScrollLock() {
  const isLocked = ref(false);
  let previousOverflow = '';

  function lock() {
    if (isLocked.value || typeof document === 'undefined') return;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    isLocked.value = true;
  }

  function unlock() {
    if (!isLocked.value || typeof document === 'undefined') return;
    document.body.style.overflow = previousOverflow;
    isLocked.value = false;
  }

  // Never leave the page locked if the owner unmounts mid-expansion.
  // Guarded so the composable also works outside a component (tests).
  if (getCurrentInstance()) onBeforeUnmount(unlock);

  return { isLocked, lock, unlock };
}
