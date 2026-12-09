import React from 'react';
import { FiInfo, FiCheckCircle, FiAlertTriangle, FiXCircle } from 'react-icons/fi';

const ICONS = {
  info:    <FiInfo />,
  success: <FiCheckCircle />,
  warning: <FiAlertTriangle />,
  danger:  <FiXCircle />,
};

/**
 * @param {'info'|'success'|'warning'|'danger'} [variant='info']
 */
export default function Alert({ variant = 'info', title, children, className = '' }) {
  return (
    <div role="alert" className={`alert alert-${variant} ${className}`}>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          fontSize: '1.25rem',
        }}
      >
        {ICONS[variant]}
      </span>
      <div>
        {title && (
          <strong style={{ display: 'block', marginBottom: 'var(--sp-1)', fontWeight: 800 }}>{title}</strong>
        )}
        {children}
      </div>
    </div>
  );
}
