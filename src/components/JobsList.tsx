import { useJobsStore } from '../store/jobsStore';
import { StatusBadge } from './StatusBadge';

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function JobsList() {
  const jobs = useJobsStore((s) => s.jobs);
  const activeJobId = useJobsStore((s) => s.activeJobId);
  const jobsLoading = useJobsStore((s) => s.jobsLoading);
  const setActiveJobId = useJobsStore((s) => s.setActiveJobId);
  const fetchJobDetails = useJobsStore((s) => s.fetchJobDetails);

  const handleSelect = (id: string) => {
    setActiveJobId(id);
    void fetchJobDetails(id);
  };

  return (
    <section className="panel panel--list" aria-labelledby="jobs-heading">
      <header className="panel__header">
        <h2 id="jobs-heading" className="panel__title">
          Jobs
        </h2>
        <span className="panel__meta">
          {jobsLoading && jobs.length === 0 ? 'Loading…' : `${jobs.length} total`}
        </span>
      </header>

      {jobs.length === 0 && !jobsLoading ? (
        <p className="empty-state">No checks yet. Launch a list above to begin.</p>
      ) : (
        <ul className="jobs-list">
          {jobs.map((job, index) => {
            const isActive = job.id === activeJobId;
            return (
              <li key={job.id} style={{ animationDelay: `${index * 40}ms` }}>
                <button
                  type="button"
                  className={`job-item${isActive ? ' job-item--active' : ''}`}
                  onClick={() => handleSelect(job.id)}
                  aria-pressed={isActive}
                >
                  <div className="job-item__top">
                    <StatusBadge status={job.status} />
                    <time dateTime={job.createdAt}>{formatDate(job.createdAt)}</time>
                  </div>
                  <code className="job-item__id">{job.id.slice(0, 8)}…</code>
                  <div className="job-item__stats">
                    <span>{job.urlCount} URLs</span>
                    <span className="stat-ok">{job.stats.success} ok</span>
                    <span className="stat-err">{job.stats.error} err</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
