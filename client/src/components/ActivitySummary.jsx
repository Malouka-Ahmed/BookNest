import { Link } from 'react-router-dom';
import Stars from './Stars';
import './ActivitySummary.css';

// Dates are stored as UTC, so format them in UTC to avoid off-by-one days
const fmt = (d) =>
  new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

export default function ActivitySummary({ item }) {
  if (item.status === 'want-to-read') return null;
  const completed = item.status === 'completed';

  return (
    <div className="activity">
      {item.startedAt && <p><span>Started</span> {fmt(item.startedAt)}</p>}
      {completed && item.finishedAt && <p><span>Finished</span> {fmt(item.finishedAt)}</p>}
      {completed && item.rating && (
        <p className="activity-rating"><Stars value={item.rating} /> <small>{item.rating} / 5</small></p>
      )}
      {completed && item.review && (
        <details>
          <summary>Your review</summary>
          <p className="activity-review">{item.review}</p>
        </details>
      )}
      <Link to={`/books/${item.book._id}`} className="activity-edit">Edit dates and review</Link>
    </div>
  );
}