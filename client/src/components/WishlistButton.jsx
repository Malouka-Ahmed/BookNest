import { useEffect, useState } from 'react';
import { apiFetch, getToken } from '../api';
import './WishlistButton.css';

export default function WishlistButton({ bookId }) {
  const loggedIn = Boolean(getToken());
  const [wishlisted, setWishlisted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loggedIn) return;
    let cancelled = false;
    apiFetch(`/api/wishlist/book/${bookId}`)
      .then((d) => !cancelled && setWishlisted(d.wishlisted))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [bookId, loggedIn]);

  // Logged-out visitors already see the "Log in" message from the list dropdown
  if (!loggedIn) return null;

  async function toggle() {
    setBusy(true);
    setError('');
    try {
      if (wishlisted) {
        await apiFetch(`/api/wishlist/${bookId}`, { method: 'DELETE' });
      } else {
        await apiFetch('/api/wishlist', { method: 'POST', body: { bookId } });
      }
      setWishlisted(!wishlisted);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className={wishlisted ? 'wish-btn on' : 'wish-btn'}
        aria-pressed={wishlisted}
        disabled={busy}
        onClick={toggle}
      >
        {wishlisted ? '♥ In your wishlist' : '♡ Add to wishlist'}
      </button>
      {error && <p className="wish-error">{error}</p>}
    </div>
  );
}