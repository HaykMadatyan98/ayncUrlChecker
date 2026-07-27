import type { JobStatus, UrlStatus } from '../types';

const LABELS: Record<JobStatus | UrlStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  failed: 'Failed',
  success: 'Success',
  error: 'Error',
};

interface StatusBadgeProps {
  status: JobStatus | UrlStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status}`} data-live={status === 'in_progress'}>
      <span className="status-badge__dot" aria-hidden />
      {LABELS[status]}
    </span>
  );
}
