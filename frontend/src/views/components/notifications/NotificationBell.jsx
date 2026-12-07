import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { useNotificationsController } from '../../../controllers/useNotificationsController.js';

/** Topbar bell: unread badge + dropdown with the 5 latest notifications. */
export default function NotificationBell() {
  const { unreadCount, items, loading, load } = useNotificationsController();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  // Load the 5 latest each time the dropdown opens.
  useEffect(() => {
    if (open) load(false, 5);
  }, [open, load]);

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const label =
    unreadCount > 0
      ? `Notifications : ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`
      : 'Notifications : aucune non lue';

  return (
    <div className="bell" ref={rootRef}>
      <button
        type="button"
        className="bell-btn"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="bell-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M12 3a6 6 0 0 0-6 6v3.5L4 16v1h16v-1l-2-3.5V9a6 6 0 0 0-6-6zm-2 16a2 2 0 0 0 4 0"
            fill="none"
            stroke="var(--c-ink)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="bell-badge" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div id="bell-panel" className="bell-panel" role="region" aria-label="Dernières notifications">
          {loading && items.length === 0 ? (
            <p className="bell-empty">Chargement…</p>
          ) : items.length === 0 ? (
            <p className="bell-empty">Aucune notification.</p>
          ) : (
            <ul className="bell-list">
              {items.map((n) => (
                <li key={n.id} className={`bell-item${n.lue ? '' : ' is-unread'}${n.isHaute ? ' is-high' : ''}`}>
                  <span className="bell-msg">{n.message}</span>
                  <span className="bell-time">{n.relativeTime()}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/notifications" className="bell-all" onClick={() => setOpen(false)}>
            Voir tout
          </Link>
        </div>
      )}

      <style>{`
        .bell { position: relative; }
        .bell-btn {
          position: relative; background: none; border: 1px solid var(--c-border); border-radius: var(--radius);
          min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
        }
        .bell-badge {
          position: absolute; top: -6px; right: -6px; min-width: 20px; height: 20px; padding: 0 5px;
          border-radius: var(--radius-full); background: var(--c-accent); color: var(--c-ink);
          border: 1px solid var(--c-ink); font-size: var(--font-size-xs); font-weight: 800;
          display: inline-flex; align-items: center; justify-content: center; line-height: 1;
        }
        .bell-panel {
          position: absolute; right: 0; top: calc(100% + var(--sp-2)); z-index: 80;
          width: min(360px, calc(100vw - 2 * var(--sp-4)));
          background: var(--c-surface); border: 1px solid var(--c-border); border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg); overflow: hidden;
        }
        .bell-list { list-style: none; max-height: 60vh; overflow-y: auto; }
        .bell-item { padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--c-border); display: flex; flex-direction: column; gap: 2px; }
        .bell-item.is-unread { font-weight: 700; }
        .bell-item.is-high { background: var(--c-accent); box-shadow: inset 4px 0 0 var(--c-danger); }
        .bell-msg { font-size: var(--font-size-sm); }
        .bell-time { font-size: var(--font-size-xs); font-weight: 400; }
        .bell-empty { padding: var(--sp-4); font-size: var(--font-size-sm); }
        .bell-all {
          display: flex; align-items: center; justify-content: center; min-height: 44px;
          font-weight: 700; color: var(--c-ink); background: var(--c-bg);
        }
      `}</style>
    </div>
  );
}
