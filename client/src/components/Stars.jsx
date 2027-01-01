import './Stars.css';

// Read-only stars that can be partly filled (3.5, 4.25, ...)
export default function Stars({ value = 0 }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i)) * 100;
        return (
          <span key={i} className="star" style={{ '--fill': `${fill}%` }}>★</span>
        );
      })}
    </span>
  );
}