import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import Hero from '../components/Hero';
import BookCard from '../components/BookCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import '../components/BookCard.css';
import './Wishlist.css';

export default function Wishlist() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/wishlist')
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setError('');
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function remove(item) {
    setBusyId(item._id);
    try {
      await apiFetch(`/api/wishlist/${item.book._id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((i) => i._id !== item._id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <Hero small title="My Wishlist" subtitle="Books you'd love to get to someday." image="/images/browse.jpg" />

      <div className="container">
        {error && <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
        {!items && !error && <Loading text="Loading your wishlist…" />}

        {items && items.length === 0 && (
          <div className="card wishlist-empty">
            <h2>Your wishlist is empty</h2>
            <p>Tap the heart on any book to save it here.</p>
            <Link to="/browse" className="btn btn-accent">Browse books</Link>
          </div>
        )}

        {items && items.length > 0 && (
          <div className="book-grid">
            {items.map((item) => (
              <BookCard key={item._id} book={item.book}>
                <button className="wishlist-remove" disabled={busyId === item._id} onClick={() => remove(item)}>
                  ♥ Remove from wishlist
                </button>
              </BookCard>
            ))}
          </div>
        )}
      </div>
    </>
  );
}