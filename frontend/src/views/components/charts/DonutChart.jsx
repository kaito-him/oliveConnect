import React from 'react';
import './DonutChart.css';

const COLORS = [
  'var(--c-primary)',
  'var(--c-secondary)',
  'var(--c-accent)',
  '#B3402F',
  '#9CB687',
  '#7B9268'
];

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
  const innerRadius = 50;
  const centerX = size / 2;
  const centerY = size / 2;

  let currentAngle = -90; // Start at top

  const slices = data.map((item, index) => {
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

    return {
      path,
      color: COLORS[index % COLORS.length],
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
              opacity="0.9"
              stroke="var(--c-surface)"
              strokeWidth="2"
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
            fontSize="24"
            fontWeight="700"
          >
            {total}
          </text>
          <text
            x={centerX}
            y={centerY + 15}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--c-ink)"
            fontSize="12"
            opacity="0.75"
          >
            Total
          </text>
        </svg>

        <div className="donut-chart__legend">
          {slices.map((slice, index) => (
            <div key={index} className="donut-chart__legend-item">
              <div
                className="donut-chart__legend-color"
                style={{ backgroundColor: slice.color }}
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
