import React from 'react';
import './BarChart.css';

const BAR_COLOR = 'var(--c-primary)';
const BAR_HIGHLIGHT = 'var(--c-ink)';
const AXIS_TEXT = 'var(--c-muted)';

export default function BarChart({ data, title, xKey, yKey }) {
  if (!data || data.length === 0) {
    return (
      <div className="bar-chart">
        <h3 className="bar-chart__title">{title}</h3>
        <p className="bar-chart__empty">Aucune donnée disponible</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d[yKey]));
  const chartHeight = 300;
  const chartWidth = 600;
  const padding = { top: 20, right: 20, bottom: 60, left: 60 };
  const barWidth = (chartWidth - padding.left - padding.right) / data.length;
  const maxIndex = data.findIndex(d => d[yKey] === maxValue);

  return (
    <div className="bar-chart">
      <h3 className="bar-chart__title">{title}</h3>
      
      <svg
        className="bar-chart__svg"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label={`${title}. ${data.length} entrées.`}
      >
        {/* Y-axis grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding.top + (chartHeight - padding.top - padding.bottom) * (1 - ratio);
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                stroke="var(--c-border)"
                strokeWidth="1"
              />
              <text
                x={padding.left - 10}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                fill={AXIS_TEXT}
                fontSize="12"
              >
                {Math.round(maxValue * ratio)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((item, index) => {
          const barHeight = maxValue > 0
            ? ((item[yKey] / maxValue) * (chartHeight - padding.top - padding.bottom))
            : 0;
          const x = padding.left + index * barWidth + barWidth * 0.1;
          const y = chartHeight - padding.bottom - barHeight;
          const width = barWidth * 0.8;

          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={width}
                height={barHeight}
                fill={index === maxIndex ? BAR_HIGHLIGHT : BAR_COLOR}
                rx="6"
              />
              <text
                x={x + width / 2}
                y={chartHeight - padding.bottom + 15}
                textAnchor="middle"
                fill={AXIS_TEXT}
                fontSize="12"
              >
                {item[xKey].length > 10 ? item[xKey].substring(0, 10) + '...' : item[xKey]}
              </text>
              <text
                x={x + width / 2}
                y={y - 5}
                textAnchor="middle"
                fill="var(--c-ink)"
                fontSize="12"
                fontWeight="600"
              >
                {item[yKey].toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* X-axis */}
        <line
          x1={padding.left}
          y1={chartHeight - padding.bottom}
          x2={chartWidth - padding.right}
          y2={chartHeight - padding.bottom}
          stroke="var(--c-muted)"
          strokeWidth="1.5"
        />

        {/* Y-axis */}
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={chartHeight - padding.bottom}
          stroke="var(--c-muted)"
          strokeWidth="1.5"
        />
      </svg>

      {/* Accessible fallback table */}
      <table className="bar-chart__table visually-hidden">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>{xKey}</th>
            <th>{yKey}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index}>
              <td>{item[xKey]}</td>
              <td>{item[yKey]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
