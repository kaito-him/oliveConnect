import React from 'react';
import Spinner from './Spinner.jsx';
import EmptyState from './EmptyState.jsx';

/**
 * @param {{ key: string, header: string, render?: (row) => React.ReactNode }[]} columns
 * @param {object[]} rows
 * @param {string}   [emptyText]
 * @param {boolean}  [loading]
 * @param {function} [onRowClick]  If provided, rows become clickable.
 */
export default function DataTable({
  columns,
  rows,
  emptyText = 'Aucun résultat.',
  loading = false,
  onRowClick,
}) {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return <EmptyState message={emptyText} />;
  }

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={row.id ?? idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              data-clickable={onRowClick ? 'true' : undefined}
            >
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
