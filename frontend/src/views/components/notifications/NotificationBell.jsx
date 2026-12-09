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
          position: relative; background: transparent; border: 2px solid var(--c-bg); border-radius: var(--radius-full);
          min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
          transition: background-color var(--transition), border-color var(--transition);
        }
        .bell-btn:hover { background: var(--c-primary-night); border-color: var(--c-secondary); }
        .bell-btn svg path { stroke: var(--c-bg); }
        .bell-badge {
          position: absolute; top: -6px; right: -6px; min-width: 20px; height: 20px; padding: 0 5px;
          border-radius: var(--radius-full); background: var(--c-danger); color: #fff;
          border: 0; box-shadow: 0 0 0 2px #fff; font-size: var(--font-size-xs); font-weight: 800;
          display: inline-flex; align-items: center; justify-content: center; line-height: 1;
        }
        .bell-panel {
          position: absolute; right: 0; top: calc(100% + var(--sp-2)); z-index: 80;
          width: min(360px, calc(100vw - 2 * var(--sp-4)));
          background: var(--c-surface); color: var(--c-ink); border: 1px solid var(--c-border); border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl); overflow: hidden;
        }
        .bell-list { list-style: none; max-height: 60vh; overflow-y: auto; }
        .bell-item { padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--c-border); display: flex; flex-direction: column; gap: 2px; }
        .bell-item { background: var(--c-surface); color: var(--c-muted); }
        .bell-item.is-unread { font-weight: 700; color: var(--c-ink); background: var(--c-accent-soft); box-shadow: inset 6px 0 0 var(--c-primary); }
        .bell-item.is-high { box-shadow: inset 6px 0 0 var(--c-danger); }
        .bell-msg { font-size: var(--font-size-sm); }
        .bell-time { font-size: var(--font-size-xs); font-weight: 400; color: var(--c-muted); }
        .bell-empty { padding: var(--sp-6) var(--sp-4); font-size: var(--font-size-sm); text-align: center; color: var(--c-muted); }
        .bell-all {
          display: flex; align-items: center; justify-content: center; min-height: 48px;
          font-weight: 700; color: var(--c-bg); background: var(--c-ink); text-decoration: none;
          transition: background-color var(--transition);
        }
        .bell-all:hover { background: var(--c-primary-night); color: var(--c-bg); }
      `}</style>
    </div>
  );
}
