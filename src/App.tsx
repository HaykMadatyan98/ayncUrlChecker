import { useEffect } from 'react';
import { CreateJobForm } from './components/CreateJobForm';
import { JobDetails } from './components/JobDetails';
import { JobsList } from './components/JobsList';
import { useJobPolling } from './hooks/useJobPolling';
import { useJobsStore } from './store/jobsStore';

export default function App() {
  const activeJobId = useJobsStore((s) => s.activeJobId);
  const fetchJobs = useJobsStore((s) => s.fetchJobs);

  useJobPolling(activeJobId);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  return (
    <div className="app">
      <div className="atmosphere" aria-hidden />

      <header className="hero">
        <div className="hero__brand">
          <span className="hero__mark" aria-hidden />
          <p className="hero__name">Reach</p>
        </div>
        <h1 className="hero__title">Async URL health checks</h1>
        <p className="hero__lede">
          Paste a list, run HEAD probes in the background, and watch each result land in real time.
        </p>
        <CreateJobForm />
      </header>

      <main className="workspace">
        <JobsList />
        <JobDetails />
      </main>

      <footer className="footer">
        <span>Reach · NestJS + React · in-memory jobs</span>
        <a className="footer__link" href="/api/docs" target="_blank" rel="noreferrer">
          API docs
        </a>
      </footer>
    </div>
  );
}
