import { create } from 'zustand';
import { jobsApi } from '../api/jobsApi';
import type { Job, JobSummary } from '../types';

interface JobsState {
  jobs: JobSummary[];
  activeJobId: string | null;
  activeJob: Job | null;
  jobsLoading: boolean;
  detailsLoading: boolean;
  creating: boolean;
  cancelling: boolean;
  error: string | null;
  createError: string | null;

  setActiveJobId: (id: string | null) => void;
  clearError: () => void;
  fetchJobs: () => Promise<void>;
  fetchJobDetails: (id: string, opts?: { silent?: boolean }) => Promise<Job | null>;
  createJob: (urls: string[]) => Promise<string | null>;
  cancelActiveJob: () => Promise<void>;
  applyJobIfActive: (job: Job, expectedId: string) => void;
}

export const useJobsStore = create<JobsState>((set, get) => ({
  jobs: [],
  activeJobId: null,
  activeJob: null,
  jobsLoading: false,
  detailsLoading: false,
  creating: false,
  cancelling: false,
  error: null,
  createError: null,

  setActiveJobId: (id) => {
    set({
      activeJobId: id,
      activeJob: id === get().activeJob?.id ? get().activeJob : null,
      error: null,
    });
  },

  clearError: () => set({ error: null, createError: null }),

  fetchJobs: async () => {
    set({ jobsLoading: true, error: null });
    try {
      const jobs = await jobsApi.list();
      set({ jobs, jobsLoading: false });
    } catch (error) {
      set({
        jobsLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load jobs',
      });
    }
  },

  fetchJobDetails: async (id, opts) => {
    if (!opts?.silent) {
      set({ detailsLoading: true, error: null });
    }

    try {
      const job = await jobsApi.get(id);
      if (get().activeJobId === id) {
        set({ activeJob: job, detailsLoading: false });
      } else if (!opts?.silent) {
        set({ detailsLoading: false });
      }
      return job;
    } catch (error) {
      if (get().activeJobId === id) {
        set({
          detailsLoading: false,
          error:
            error instanceof Error ? error.message : 'Failed to load job details',
        });
      }
      return null;
    }
  },

  createJob: async (urls) => {
    set({ creating: true, createError: null, error: null });
    try {
      const { jobId } = await jobsApi.create(urls);
      set({ creating: false, activeJobId: jobId, activeJob: null });
      await get().fetchJobs();
      await get().fetchJobDetails(jobId);
      return jobId;
    } catch (error) {
      set({
        creating: false,
        createError:
          error instanceof Error ? error.message : 'Failed to create job',
      });
      return null;
    }
  },

  cancelActiveJob: async () => {
    const id = get().activeJobId;
    if (!id) {
      return;
    }

    set({ cancelling: true, error: null });
    try {
      const job = await jobsApi.cancel(id);
      if (get().activeJobId === id) {
        set({ activeJob: job, cancelling: false });
      } else {
        set({ cancelling: false });
      }
      await get().fetchJobs();
    } catch (error) {
      set({
        cancelling: false,
        error: error instanceof Error ? error.message : 'Failed to cancel job',
      });
    }
  },

  applyJobIfActive: (job, expectedId) => {
    if (get().activeJobId === expectedId) {
      set({ activeJob: job });
    }
  },
}));
