import type { JobStatus } from '@/types';

type Listener = (event: { status: JobStatus; message: string; progress?: number }) => void;

const listeners = new Map<string, Set<Listener>>();

export function subscribe(designFileId: string, listener: Listener): () => void {
  if (!listeners.has(designFileId)) listeners.set(designFileId, new Set());
  listeners.get(designFileId)!.add(listener);
  return () => listeners.get(designFileId)?.delete(listener);
}

export function emit(designFileId: string, status: JobStatus, message: string, progress?: number): void {
  listeners.get(designFileId)?.forEach(fn => fn({ status, message, progress }));
}
