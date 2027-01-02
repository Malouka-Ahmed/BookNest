import './DonutChart.css';

const COLORS = ['#5b3a29', '#d98c3f', '#4a7c59', '#b5442f', '#7a6a5c', '#c9a227'];

// data: [{ label, value }]
export default function DonutChart({ data, centerLabel = '' }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return <p className="muted">Nothing here yet.</p>;

  const R = 40;
  const C = 2 * Math.PI * R; // circumference

  const visible = data.filter((d) => d.value > 0);

  // Each slice starts where the previous ones end, computed without changing any variable
  const segments = visible.map((d, i) => {
    const before = visible.slice(0, i).reduce((sum, x) => sum + x.value, 0);
    return {
      ...d,
      len: (d.value / total) * C,
      offset: (before / total) * C,
      color: COLORS[i % COLORS.length],
    };
  });

  return (
    <div className="donut">
      <svg viewBox="0 0 100 100" className="donut-svg" role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(', ')}>
        <circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-border)" strokeWidth="16" />
        {segments.map((s) => (
          <circle key={s.label} cx="50" cy="50" r={R} fill="none" stroke={s.color} strokeWidth="16"
            strokeDasharray={`${s.len} ${C - s.len}`} strokeDashoffset={-s.offset}
            transform="rotate(-90 50 50)">
            <title>{s.label}: {s.value}</title>
          </circle>
        ))}
        <text x="50" y="50" textAnchor="middle" className="donut-total">{total}</text>
        <text x="50" y="61" textAnchor="middle" className="donut-sub">{centerLabel}</text>
      </svg>

      <ul className="donut-legend">
        {segments.map((s) => (
          <li key={s.label}>
            <span className="donut-swatch" style={{ background: s.color }} />
            {s.label}
            <strong>{s.value} ({Math.round((s.value / total) * 100)}%)</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}