import { useJobsStore } from '../store/jobsStore';
import { isTerminalStatus } from '../types';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

function formatDuration(ms: number | null): string {
  if (ms === null) {
    return '—';
  }
  if (ms < 1000) {
    return `${ms} ms`;
  }
  return `${(ms / 1000).toFixed(1)} s`;
}

export function JobDetails() {
  const activeJobId = useJobsStore((s) => s.activeJobId);
  const activeJob = useJobsStore((s) => s.activeJob);
  const detailsLoading = useJobsStore((s) => s.detailsLoading);
  const cancelling = useJobsStore((s) => s.cancelling);
  const error = useJobsStore((s) => s.error);
  const cancelActiveJob = useJobsStore((s) => s.cancelActiveJob);

  if (!activeJobId) {
    return (
      <section className="panel panel--details" aria-labelledby="details-heading">
        <header className="panel__header">
          <h2 id="details-heading" className="panel__title">
            Active job
          </h2>
        </header>
        <p className="empty-state">
          Select a job from the list or start a new check to see live results.
        </p>
      </section>
    );
  }

  if (detailsLoading && !activeJob) {
    return (
      <section className="panel panel--details" aria-labelledby="details-heading">
        <header className="panel__header">
          <h2 id="details-heading" className="panel__title">
            Active job
          </h2>
        </header>
        <p className="empty-state">Loading job details…</p>
      </section>
    );
  }

  if (!activeJob) {
    return (
      <section className="panel panel--details" aria-labelledby="details-heading">
        <header className="panel__header">
          <h2 id="details-heading" className="panel__title">
            Active job
          </h2>
        </header>
        <p className="empty-state form-error">{error ?? 'Job not found'}</p>
      </section>
    );
  }

  const processed = activeJob.urls.filter(
    (item) =>
      item.status === 'success' ||
      item.status === 'error' ||
      item.status === 'cancelled',
  ).length;
  const canCancel = !isTerminalStatus(activeJob.status);

  return (
    <section className="panel panel--details" aria-labelledby="details-heading">
      <header className="panel__header panel__header--row">
        <div>
          <h2 id="details-heading" className="panel__title">
            Active job
          </h2>
          <code className="job-full-id">{activeJob.id}</code>
        </div>
        <div className="panel__actions">
          <StatusBadge status={activeJob.status} />
          {canCancel ? (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => void cancelActiveJob()}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling…' : 'Отменить задание'}
            </button>
          ) : null}
        </div>
      </header>

      <div className="details-progress">
        <p className="details-progress__text">
          {processed} из {activeJob.urls.length} обработано
        </p>
        <ProgressBar value={processed} max={activeJob.urls.length} />
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="url-list">
        {activeJob.urls.map((item) => (
          <li key={`${activeJob.id}-${item.url}`} className="url-row">
            <div className="url-row__main">
              <StatusBadge status={item.status} />
              <a
                className="url-row__link"
                href={item.url}
                target="_blank"
                rel="noreferrer"
              >
                {item.url}
              </a>
            </div>
            <div className="url-row__meta">
              <span>{item.httpStatus ?? '—'}</span>
              <span>{formatDuration(item.durationMs)}</span>
              {item.error ? <span className="url-row__error">{item.error}</span> : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
