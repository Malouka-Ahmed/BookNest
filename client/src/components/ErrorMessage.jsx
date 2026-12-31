import './StatusMessage.css';

export default function ErrorMessage({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="status-box status-error" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}