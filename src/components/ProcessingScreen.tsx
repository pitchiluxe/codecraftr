'use client';

import { useEffect, useState } from 'react';
import { useRouter }           from 'next/navigation';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import type { JobStatus }      from '@/types';

interface Props {
  designFileId:  string;
  initialStatus: JobStatus;
}

const STEP_LABELS: Record<string, string> = {
  queued:     'Waiting in queue…',
  extracting: 'Extracting components from design…',
  generating: 'Generating code with AI…',
  done:       'Code generation complete!',
  error:      'An error occurred',
};

export default function ProcessingScreen({ designFileId, initialStatus }: Props) {
  const router = useRouter();
  const [status, setStatus]  = useState<JobStatus>(initialStatus);
  const [message, setMessage] = useState(STEP_LABELS[initialStatus] ?? '');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (status === 'done' || status === 'error') return;

    const es = new EventSource(`/api/events?id=${designFileId}`);
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as { status: JobStatus; message: string; progress?: number };
        setStatus(data.status);
        setMessage(data.message);
        if (data.progress !== undefined) setProgress(data.progress);
        if (data.status === 'done') {
          es.close();
          setTimeout(() => router.refresh(), 600);
        }
        if (data.status === 'error') es.close();
      } catch {}
    };
    es.onerror = () => es.close();
    return () => es.close();
  }, [designFileId, router, status]);

  const isDone  = status === 'done';
  const isError = status === 'error';

  return (
    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
      <div className="w-20 h-20 rounded-2xl glass flex items-center justify-center mb-6">
        {isDone  ? <CheckCircle2 size={36} className="text-green-400" /> :
         isError ? <XCircle     size={36} className="text-red-400"   /> :
                   <Loader2     size={36} className="text-violet-400 animate-spin" />}
      </div>

      <h2 className="text-xl font-semibold text-white mb-2">
        {isDone ? 'Done!' : isError ? 'Error' : 'Processing…'}
      </h2>
      <p className="text-zinc-400 text-sm mb-8 max-w-sm text-center">{message}</p>

      {!isDone && !isError && (
        <div className="w-64 h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-gradient-to-r from-violet-600 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      )}
      {!isDone && !isError && (
        <span className="text-xs text-zinc-600">{progress}%</span>
      )}

      {isDone && (
        <button
          onClick={() => router.refresh()}
          className="mt-4 px-6 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
        >
          View Generated Code
        </button>
      )}
    </div>
  );
}
