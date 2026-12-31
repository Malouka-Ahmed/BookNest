import './StatusMessage.css';

export default function Loading({ text = 'Loading…' }) {
  return (
    <div className="status-box" role="status">
      <div className="spinner" aria-hidden="true"></div>
      <p>{text}</p>
    </div>
  );
}