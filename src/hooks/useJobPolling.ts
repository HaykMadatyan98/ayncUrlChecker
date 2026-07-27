import { useEffect, useRef } from 'react';
import { jobsApi } from '../api/jobsApi';
import { useJobsStore } from '../store/jobsStore';
import { isTerminalStatus } from '../types';

const POLL_INTERVAL_MS = 1000;

export function useJobPolling(jobId: string | null) {
  const applyJobIfActive = useJobsStore((s) => s.applyJobIfActive);
  const fetchJobs = useJobsStore((s) => s.fetchJobs);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!jobId) {
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const expectedId = jobId;
    const requestGeneration = ++requestIdRef.current;

    const poll = async () => {
      if (cancelled || requestIdRef.current !== requestGeneration) {
        return;
      }

      try {
        const job = await jobsApi.get(expectedId);
        if (cancelled || requestIdRef.current !== requestGeneration) {
          return;
        }

        applyJobIfActive(job, expectedId);

        if (isTerminalStatus(job.status)) {
          void fetchJobs();
          return;
        }
      } catch {
        // keep polling unless unmounted / switched
      }

      if (!cancelled && requestIdRef.current === requestGeneration) {
        timer = setTimeout(() => {
          void poll();
        }, POLL_INTERVAL_MS);
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [jobId, applyJobIfActive, fetchJobs]);
}
