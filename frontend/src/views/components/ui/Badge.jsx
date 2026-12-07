import React from 'react';
import { statusBadge } from '../../../utils/statusVariants.js';

/**
 * @param {'default'|'primary'|'secondary'|'accent'|'success'|'warning'|'danger'|'ghost'} [variant]
 * @param {string} [code]  If provided, variant + label are looked up from statusBadge map.
 */
export default function Badge({ variant = 'default', code, children, className = '' }) {
  if (code) {
    const mapped = statusBadge(code);
    return (
      <span className={`badge badge-${mapped.variant} ${className}`}>
        {mapped.label}
      </span>
    );
  }
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
}
