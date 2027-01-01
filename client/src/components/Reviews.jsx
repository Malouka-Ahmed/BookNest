import { useEffect, useState } from 'react';
import Loading from './Loading';
import ErrorMessage from './ErrorMessage';
import './Reviews.css';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function Reviews({ bookId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/books/${bookId}/reviews`)
      .then((r) => {
        if (!r.ok) throw new Error('Could not load reviews');
        return r.json();
      })
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [bookId]);

  if (error) return <ErrorMessage message={error} />;
  if (!data) return <Loading text="Loading reviews…" />;

  return (
    <section className="reviews">
      <h2>Reader reviews</h2>
      <p className="muted">
        {data.count > 0
          ? `★ ${data.average.toFixed(1)} from ${data.count} reader${data.count > 1 ? 's' : ''}`
          : 'No ratings yet. Finish this book and be the first.'}
      </p>

      {data.reviews.map((r) => (
        <div key={r._id} className="card review">
          <div className="review-head">
            <strong>{r.name}</strong>
            {r.rating && <span className="review-stars" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</span>}
          </div>
          <p>{r.review}</p>
          <small className="muted">{new Date(r.date).toLocaleDateString()}</small>
        </div>
      ))}
    </section>
  );
}