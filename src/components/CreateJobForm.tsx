import type { FormEvent } from 'react';
import { useState } from 'react';
import { useJobsStore } from '../store/jobsStore';

function parseUrls(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function CreateJobForm() {
  const [text, setText] = useState('');
  const createJob = useJobsStore((s) => s.createJob);
  const creating = useJobsStore((s) => s.creating);
  const createError = useJobsStore((s) => s.createError);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const urls = parseUrls(text);
    if (urls.length === 0) {
      return;
    }

    const jobId = await createJob(urls);
    if (jobId) {
      setText('');
    }
  };

  const lineCount = parseUrls(text).length;

  return (
    <form className="create-form" onSubmit={handleSubmit}>
      <div className="create-form__head">
        <label htmlFor="urls" className="create-form__label">
          URL list
        </label>
        <span className="create-form__hint">
          {lineCount === 0
            ? 'One URL per line · max 50'
            : `${lineCount} URL${lineCount === 1 ? '' : 's'}${lineCount > 50 ? ' · limit is 50' : ''}`}
        </span>
      </div>

      <textarea
        id="urls"
        className="create-form__textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          'https://example.com\nhttps://httpbin.org/status/200\nhttps://httpbin.org/delay/1'
        }
        rows={6}
        spellCheck={false}
        disabled={creating}
      />

      {createError ? (
        <p className="form-error" role="alert">
          {createError}
        </p>
      ) : null}

      <div className="create-form__actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={creating || lineCount === 0 || lineCount > 50}
        >
          {creating ? 'Starting…' : 'Запустить проверку'}
        </button>
      </div>
    </form>
  );
}
