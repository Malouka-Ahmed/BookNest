import { Link } from 'react-router-dom';
import Hero from '../components/Hero';

export default function NotFound() {
  return (
    <>
      <Hero small title="Page not found" subtitle="This page doesn't exist, or it moved." />
      <div className="container" style={{ textAlign: 'center' }}>
        <p>Let's get you back to the books.</p>
        <Link to="/" className="btn">Go home</Link>{' '}
        <Link to="/browse" className="btn btn-accent">Browse books</Link>
      </div>
    </>
  );
}