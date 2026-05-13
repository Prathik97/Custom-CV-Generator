const STEPS = [
  'Parsing JD...',
  'Selecting relevant projects...',
  'Rewriting bullets...',
  'Customising summary...',
  'Building your CV...'
];

export default function ProgressBar({ currentStep, error, onRetry }) {
  return (
    <div className="progress-container">
      <div className="progress-steps">
        {STEPS.map((label, i) => {
          const isDone = i < currentStep;
          const isActive = i === currentStep;
          const isFailed = error && i === currentStep;

          return (
            <div key={i} className={`progress-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''} ${isFailed ? 'failed' : ''}`}>
              <div className="step-indicator">
                {isDone ? '✓' : isActive ? (isFailed ? '✕' : '●') : '○'}
              </div>
              <span className="step-label">
                Step {i + 1}: {label}
              </span>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="error-box">
          <p className="error-msg">{error}</p>
          {onRetry && (
            <button className="btn-secondary" onClick={onRetry}>Retry this step</button>
          )}
        </div>
      )}
    </div>
  );
}
