import React from 'react';

/**
 * @param {'primary'|'secondary'|'accent'|'ghost'|'danger'} [variant='primary']
 * @param {'sm'|'md'} [size='md']
 * @param {boolean} [loading=false]
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}) {
  const cls = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {loading && (
        <span
          className="spinner"
          style={{ width: '16px', height: '16px', borderWidth: '2px' }}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
