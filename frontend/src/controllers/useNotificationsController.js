import { useCallback, useEffect, useRef, useState } from 'react';

import { notificationService } from '../services/notificationService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

const POLL_MS = 30000;
/** Lets every instance of the hook (bell + page) refresh after a change made by another one. */
const CHANGED = 'oliveconnect:notifications-changed';

/**
 * Notifications of the current user.
 * - `unreadCount` is polled every 30 s, and not while the tab is hidden (it refreshes as soon as
 *   the tab is visible again).
 * - `items` is loaded on demand with `load(onlyUnread, limit)`.
 */
export function useNotificationsController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const lastLoad = useRef(null); // null until load() has been called

  const refreshCount = useCallback(async () => {
    try {
      setUnreadCount(await notificationService.unreadCount());
    } catch {
      // polling errors are silent: the next tick retries (a 401 is handled by the http client)
    }
  }, []);

  const load = useCallback(async (onlyUnread = false, limit = 0) => {
    lastLoad.current = { onlyUnread, limit };
    setLoading(true);
    try {
      const list = await notificationService.list(onlyUnread);
      setItems(limit > 0 ? list.slice(0, limit) : list);
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Polling, paused while the tab is hidden.
  useEffect(() => {
    refreshCount();
    const tick = () => {
      if (!document.hidden) refreshCount();
    };
    const timer = setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [refreshCount]);

  // Another instance changed something.
  useEffect(() => {
    const onChanged = () => {
      refreshCount();
      if (lastLoad.current) load(lastLoad.current.onlyUnread, lastLoad.current.limit);
    };
    window.addEventListener(CHANGED, onChanged);
    return () => window.removeEventListener(CHANGED, onChanged);
  }, [refreshCount, load]);

  const notifyChanged = () => window.dispatchEvent(new CustomEvent(CHANGED));

  const markRead = useCallback(
    async (id) => {
      try {
        await notificationService.markRead(id);
        notifyChanged();
      } catch (err) {
        toastRef.current.error(errorMessage(err));
      }
    },
    []
  );

  const markAllRead = useCallback(async () => {
    try {
      await notificationService.markAllRead();
      notifyChanged();
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    }
  }, []);

  return { unreadCount, items, loading, load, refreshCount, markRead, markAllRead };
}
