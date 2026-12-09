import React from 'react';
import './DonutChart.css';

// Colour-blind-safe sequence: strong lightness steps, no red/green reliance.
const COLORS = [
  'var(--c-ink)',
  'var(--c-primary-deep)',
  'var(--c-secondary)',
  'var(--c-accent)',
  'var(--c-bg-deep)'
];
const DANGER_COLOR = 'var(--c-danger)';
// Slices whose label means "danger" (refused / rejected) use --c-danger.
const DANGER_LABELS = ['REFUSEE', 'REJETEE'];
const GAP_STROKE = 'var(--c-surface)';

export default function DonutChart({ data, title, labelKey, valueKey }) {
  if (!data || data.length === 0) {
    return (
      <div className="donut-chart">
        <h3 className="donut-chart__title">{title}</h3>
        <p className="donut-chart__empty">Aucune donnée disponible</p>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item[valueKey], 0);
  
  if (total === 0) {
    return (
      <div className="donut-chart">
        <h3 className="donut-chart__title">{title}</h3>
        <p className="donut-chart__empty">Aucune donnée disponible</p>
      </div>
    );
  }

  const size = 200;
  const radius = 80;
  const innerRadius = radius * 0.65;
  const centerX = size / 2;
  const centerY = size / 2;

  let currentAngle = -90; // Start at top
  let paletteIndex = 0;

  const slices = data.map((item) => {
    const percentage = (item[valueKey] / total) * 100;
    const angle = (item[valueKey] / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;

    currentAngle = endAngle;

    // Convert angles to radians
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    // Calculate outer arc points
    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);

    // Calculate inner arc points
    const x3 = centerX + innerRadius * Math.cos(endRad);
    const y3 = centerY + innerRadius * Math.sin(endRad);
    const x4 = centerX + innerRadius * Math.cos(startRad);
    const y4 = centerY + innerRadius * Math.sin(startRad);

    const largeArc = angle > 180 ? 1 : 0;

    const path = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}`,
      'Z'
    ].join(' ');

    const isDanger = DANGER_LABELS.includes(String(item[labelKey]).toUpperCase());
    const color = isDanger ? DANGER_COLOR : COLORS[paletteIndex++ % COLORS.length];

    return {
      path,
      color,
      outlined: color === 'var(--c-accent)',
      label: item[labelKey],
      value: item[valueKey],
      percentage: percentage.toFixed(1)
    };
  });

  return (
    <div className="donut-chart">
      <h3 className="donut-chart__title">{title}</h3>
      
      <div className="donut-chart__container">
        <svg
          className="donut-chart__svg"
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`${title}. Total: ${total}.`}
        >
          {slices.map((slice, index) => (
            <path
              key={index}
              d={slice.path}
              fill={slice.color}
              stroke={slice.outlined ? 'var(--c-ink)' : GAP_STROKE}
              strokeWidth={slice.outlined ? '1' : '3'}
            >
              <title>{`${slice.label}: ${slice.value} (${slice.percentage}%)`}</title>
            </path>
          ))}

          {/* Center text */}
          <text
            x={centerX}
            y={centerY - 5}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--c-ink)"
            fontSize="28"
            fontWeight="700"
          >
            {total}
          </text>
          <text
            x={centerX}
            y={centerY + 15}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--c-muted)"
            fontSize="12"
          >
            Total
          </text>
        </svg>

        <div className="donut-chart__legend">
          {slices.map((slice, index) => (
            <div key={index} className="donut-chart__legend-item">
              <div
                className="donut-chart__legend-color"
                style={{
                  backgroundColor: slice.color,
                  ...(slice.outlined && { boxShadow: 'inset 0 0 0 1px var(--c-ink)' })
                }}
              />
              <span className="donut-chart__legend-label">
                {slice.label} ({slice.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Accessible fallback table */}
      <table className="donut-chart__table visually-hidden">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>{labelKey}</th>
            <th>{valueKey}</th>
            <th>Pourcentage</th>
          </tr>
        </thead>
        <tbody>
          {slices.map((slice, index) => (
            <tr key={index}>
              <td>{slice.label}</td>
              <td>{slice.value}</td>
              <td>{slice.percentage}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
