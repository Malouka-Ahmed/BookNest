import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import Hero from '../components/Hero';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import './Stats.css';
import DonutChart from '../components/DonutChart';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Stats() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [target, setTarget] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/stats?year=${year}`)
      .then((data) => {
        if (cancelled) return;
        setStats(data);
        setTarget(data.goal ? String(data.goal.target) : '');
        setError('');
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [year, reloadKey]);

  async function saveGoal(e) {
    e.preventDefault();
    setMessage('');
    try {
      await apiFetch('/api/stats/goal', { method: 'PUT', body: { year, target: Number(target) } });
      setMessage('Goal saved');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage(err.message);
    }
  }

  const ready = stats && stats.year === year;
  const goal = ready ? stats.goal : null;
  const pct = goal ? Math.min(100, Math.round((stats.completed / goal.target) * 100)) : 0;
  const maxMonth = ready ? Math.max(1, ...stats.perMonth) : 1;
  const maxRating = ready ? Math.max(1, ...stats.ratingDist) : 1;

  return (
    <>
      <Hero small title="Reading stats" subtitle="See how your reading year is going." image="/images/library.jpg" />

      <div className="container">
        <div className="stats-year">
          <button className="btn" onClick={() => setYear(year - 1)} aria-label="Previous year">‹</button>
          <h2>{year}</h2>
          <button className="btn" onClick={() => setYear(year + 1)} disabled={year >= thisYear} aria-label="Next year">›</button>
        </div>

        {error && <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
        {!ready && !error && <Loading text="Loading your stats…" />}

        {ready && (
          <>
            <div className="card goal-card">
              <h3>Yearly reading goal</h3>
              {goal ? (
                <>
                  <p>
                    <strong>{stats.completed}</strong> of <strong>{goal.target}</strong> books ({pct}%)
                  </p>
                  <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </>
              ) : (
                <p className="muted">No goal set for {year}. Choose how many books you want to read.</p>
              )}
              <form onSubmit={saveGoal} className="goal-form">
                <input
                  type="number"
                  min="1"
                  max="1000"
                  placeholder="Books this year"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  required
                />
                <button className="btn" type="submit">{goal ? 'Update goal' : 'Set goal'}</button>
              </form>
              {message && <p role="status">{message}</p>}
            </div>

            <div className="stats-grid">
              <div className="card stat"><h2>{stats.completed}</h2><p>Books finished in {year}</p></div>
              <div className="card stat"><h2>{stats.pages}</h2><p>Pages read</p></div>
              <div className="card stat"><h2>{stats.avgRating ? stats.avgRating.toFixed(1) : '–'}</h2><p>Average rating</p></div>
              <div className="card stat"><h2>{stats.avgDays ? Math.round(stats.avgDays) : '–'}</h2><p>Days per book (average)</p></div>
            </div>

            <div className="card">
              <h3>Books finished per month</h3>
              <div className="month-chart">
                {stats.perMonth.map((count, i) => (
                  <div key={MONTHS[i]} className="month-col">
                    <span className="month-count">{count || ''}</span>
                    <div className="month-bar" style={{ height: `${(count / maxMonth) * 100}%` }} />
                    <span className="month-label">{MONTHS[i]}</span>
                  </div>
                ))}
              </div>
            </div>

                        <div className="charts-row">
              <div className="card">
                <h3>Genres finished in {year}</h3>
                <DonutChart
                  centerLabel="books"
                  data={stats.topGenres.map((g) => ({ label: g.genre, value: g.count }))}
                />
              </div>
              <div className="card">
                <h3>Your whole library</h3>
                <DonutChart
                  centerLabel="books"
                  data={[
                    { label: 'Reading', value: stats.statusCounts.reading },
                    { label: 'Completed', value: stats.statusCounts.completed },
                    { label: 'Want to read', value: stats.statusCounts.wantToRead },
                  ]}
                />
              </div>
            </div>

            <div className="card" style={{ marginTop: '1rem' }}>
              <h3>How you rate your books ({year})</h3>
              {stats.ratingDist.every((c) => c === 0) ? (
                <p className="muted">Rate a finished book to see your rating pattern.</p>
              ) : (
                <div className="month-chart">
                  {stats.ratingDist.map((count, i) => (
                    <div key={i} className="month-col">
                      <span className="month-count">{count || ''}</span>
                      <div className="month-bar" style={{ height: `${(count / maxRating) * 100}%` }} />
                      <span className="month-label">{(i + 1) / 2}★</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}