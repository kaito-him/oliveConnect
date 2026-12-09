import React, { useEffect, useState } from 'react';
import { FiBell } from 'react-icons/fi';

import { useNotificationsController } from '../../controllers/useNotificationsController.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const FILTERS = [
  { id: 'toutes', label: 'Toutes', onlyUnread: false },
  { id: 'non-lues', label: 'Non lues', onlyUnread: true },
];

export default function NotificationsPage() {
  const { unreadCount, items, loading, load, markRead, markAllRead } = useNotificationsController();
  const [filter, setFilter] = useState('toutes');
  const onlyUnread = FILTERS.find((f) => f.id === filter).onlyUnread;

  useEffect(() => {
    load(onlyUnread, 0);
  }, [onlyUnread, load]);

  return (
    <div className="stack">
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Vous êtes à jour.'}
        actions={
          <Button variant="secondary" disabled={unreadCount === 0} onClick={markAllRead}>
            Tout marquer comme lu
          </Button>
        }
      />

      <div role="group" aria-label="Filtrer les notifications" style={{ display: 'flex', gap: 'var(--sp-2)' }}>
        {FILTERS.map((f) => (
          <Button
            key={f.id}
            variant={filter === f.id ? 'primary' : 'ghost'}
            aria-pressed={filter === f.id}
            style={{ minHeight: '44px' }}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {loading && items.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
          <Spinner size="lg" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<FiBell />} message={onlyUnread ? 'Aucune notification non lue.' : "Vous n'avez aucune notification."} />
      ) : (
        <ul className="notif-list" aria-live="polite">
          {items.map((n) => (
            <li key={n.id} className={`notif${n.lue ? '' : ' is-unread'}${n.isHaute ? ' is-high' : ''}`}>
              <div className="notif-body">
                <p className="notif-msg">{n.message}</p>
                <p className="notif-meta">
                  {n.isHaute && <Badge code="HAUTE" />} <span>{n.relativeTime()}</span>
                  {!n.lue && <span className="notif-dot"> · Non lue</span>}
                </p>
              </div>
              {!n.lue && (
                <Button size="sm" variant="secondary" style={{ minHeight: '44px' }} onClick={() => markRead(n.id)}>
                  Marquer comme lue
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <style>{`
        .notif-list { list-style: none; display: flex; flex-direction: column; gap: var(--sp-3); }
        .notif {
          display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3);
          background: var(--c-surface); color: var(--c-muted); border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: var(--sp-4);
        }
        .notif.is-unread { font-weight: 700; color: var(--c-ink); background: var(--c-accent-soft); box-shadow: inset 6px 0 0 var(--c-primary); }
        .notif.is-high { box-shadow: inset 6px 0 0 var(--c-danger); }
        .notif-body { flex: 1 1 260px; min-width: 0; }
        .notif-meta { font-size: var(--font-size-sm); font-weight: 400; display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; }
      `}</style>
    </div>
  );
}
