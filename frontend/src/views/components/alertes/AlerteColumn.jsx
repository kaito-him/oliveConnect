import React from 'react';

import AlerteCard from './AlerteCard.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import '../../../styles/boards.css';

/**
 * One kanban column.
 * @param {string} title
 * @param {import('../../../models/Alerte.js').Alerte[]} alertes
 * @param {import('../../../models/Alerte.js').Alerte|null} selected
 * @param {(a: object) => void} onSelect
 */
export default function AlerteColumn({ title, alertes, selected, onSelect }) {
  return (
    <div className="board-col">
      <h3 className="board-col__head">
        <span>{title}</span>
        <span className="board-col__count">{alertes.length}</span>
      </h3>
      <div className="board-col__body">
        {alertes.length === 0 ? (
          <EmptyState message="Aucune alerte dans cette colonne." />
        ) : (
          alertes.map((a) => (
            <AlerteCard
              key={a.id}
              alerte={a}
              selected={selected?.id === a.id}
              onSelect={() => onSelect(a)}
            />
          ))
        )}
      </div>
    </div>
  );
}
