import type { Job, JobSummary } from '../types';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as {
        message?: string | string[];
        hint?: string;
      };
      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (typeof body.message === 'string') {
        message = body.message;
      }
      if (body.hint) {
        message = `${message}. ${body.hint}`;
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const jobsApi = {
  create(urls: string[]): Promise<{ jobId: string }> {
    return request('/api/jobs', {
      method: 'POST',
      body: JSON.stringify({ urls }),
    });
  },

  list(): Promise<JobSummary[]> {
    return request('/api/jobs');
  },

  get(id: string): Promise<Job> {
    return request(`/api/jobs/${id}`);
  },

  cancel(id: string): Promise<Job> {
    return request(`/api/jobs/${id}`, { method: 'DELETE' });
  },
};
