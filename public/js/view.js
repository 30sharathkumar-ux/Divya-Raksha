/* Resources owned by the current route and keyboard focus inside dialogs. */
(function () {
  'use strict';
  const cleanup = new Set();

  /** Register cleanup for the next route change and return an unsubscribe function. */
  function onLeave(callback) {
    cleanup.add(callback);
    return () => cleanup.delete(callback);
  }
  /** Release timers, dialogs and input devices before replacing the page. */
  function leave() {
    for (const callback of [...cleanup].reverse()) {
      cleanup.delete(callback);
      callback();
    }
  }
  /** Schedule a callback for the current page and return its cancellation function. */
  function delay(callback, ms) {
    const timer = setTimeout(() => {
      remove();
      callback();
    }, ms);
    const remove = onLeave(() => clearTimeout(timer));
    return () => { clearTimeout(timer); remove(); };
  }
  /** Run the latest input update once typing pauses, while the page is still active. */
  function debounce(callback, ms) {
    let cancel;
    return () => {
      cancel?.();
      cancel = delay(callback, ms);
    };
  }
  /** Keep keyboard focus in a visible dialog and restore its opener on dismissal. */
  function dialog(element, dismiss) {
    const opener = document.activeElement;
    const controls = () => [...element.querySelectorAll('button, a[href], input, select, textarea')]
      .filter((item) => !item.disabled && item.getClientRects().length);
    const keydown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismiss();
      } else if (event.key === 'Tab') {
        const items = controls();
        const first = items[0];
        const last = items.at(-1);
        if (!element.contains(document.activeElement) ||
            document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    };
    document.addEventListener('keydown', keydown);
    const remove = onLeave(dismiss);
    controls()[0]?.focus({ preventScroll: true });
    return () => {
      remove();
      document.removeEventListener('keydown', keydown);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }
  window.AuviraView = { onLeave, leave, delay, debounce, dialog };
})();
