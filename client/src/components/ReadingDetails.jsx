import { useState } from 'react';
import { apiFetch } from '../api';
import './ReadingDetails.css';

const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Dates, rating and review for one book on the user's shelf.
// Re-mounted (via key) whenever the status changes, so the form always matches the entry.
export default function ReadingDetails({ entry, onSaved }) {
  const completed = entry.status === 'completed';
  const [form, setForm] = useState({
    startedAt: toInput(entry.startedAt),
    finishedAt: toInput(entry.finishedAt),
    rating: entry.rating || 0,
    review: entry.review || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [hover, setHover] = useState(0);
  const today = new Date().toISOString().slice(0, 10);
  const shown = hover || form.rating; // what the stars display: hover preview, else saved value

  if (entry.status === 'want-to-read') return null;

  const set = (field, value) => setForm({ ...form, [field]: value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const body = { startedAt: form.startedAt || null };
      if (completed) {
        body.finishedAt = form.finishedAt;
        body.rating = form.rating || null;
        body.review = form.review;
      }
      const updated = await apiFetch(`/api/library/${entry._id}/details`, { method: 'PUT', body });
      onSaved(updated);
      setMessage('Saved');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="reading-details" onSubmit={handleSubmit}>
      <h3>{completed ? 'Your reading notes' : 'Reading dates'}</h3>

      <div className="rd-row">
        <div className="form-group">
          <label htmlFor="rd-start">Start date</label>
          <input id="rd-start" type="date" max={today} value={form.startedAt}
            onChange={(e) => set('startedAt', e.target.value)} />
        </div>
        {completed && (
          <div className="form-group">
            <label htmlFor="rd-end">Finish date</label>
            <input id="rd-end" type="date" max={today} min={form.startedAt || undefined}
              value={form.finishedAt} onChange={(e) => set('finishedAt', e.target.value)} required />
          </div>
        )}
      </div>

      {completed && (
        <>
            <div className="form-group">
            <label>Your rating {shown > 0 && <strong>({shown} / 5)</strong>}</label>
            <div className="rd-stars" role="group" aria-label="Rating" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => {
                const fill = Math.max(0, Math.min(1, shown - (n - 1))) * 100;
                return (
                  <span key={n} className="rd-star" style={{ '--fill': `${fill}%` }}>
                    ★
                    <button type="button" className="rd-half rd-left" aria-label={`${n - 0.5} stars`}
                      onMouseEnter={() => setHover(n - 0.5)}
                      onFocus={() => setHover(n - 0.5)}
                      onBlur={() => setHover(0)}
                      onClick={() => set('rating', form.rating === n - 0.5 ? 0 : n - 0.5)} />
                    <button type="button" className="rd-half rd-right" aria-label={`${n} stars`}
                      onMouseEnter={() => setHover(n)}
                      onFocus={() => setHover(n)}
                      onBlur={() => setHover(0)}
                      onClick={() => set('rating', form.rating === n ? 0 : n)} />
                  </span>
                );
              })}
            </div>
            <small className="rd-hint">Hover to preview, click to set. Click the same spot again to clear.</small>
          </div>

          <div className="form-group">
            <label htmlFor="rd-review">Review</label>
            <textarea id="rd-review" rows="4" maxLength="2000" placeholder="What did you think?"
              value={form.review} onChange={(e) => set('review', e.target.value)} />
          </div>
        </>
      )}

      <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
      <p role="status" className={error ? 'rd-error' : 'rd-ok'}>{error || message}</p>
    </form>
  );
}