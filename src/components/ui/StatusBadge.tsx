import type { JobStatus } from '@/types';
import { Loader2, CheckCircle2, XCircle, Clock, Cpu } from 'lucide-react';
import { clsx } from 'clsx';

const CONFIG: Record<JobStatus, { label: string; className: string; Icon: React.ElementType }> = {
  queued:     { label: 'Queued',      className: 'bg-zinc-800 text-zinc-400',    Icon: Clock },
  extracting: { label: 'Extracting',  className: 'bg-blue-900/50 text-blue-300', Icon: Cpu },
  generating: { label: 'Generating',  className: 'bg-violet-900/50 text-violet-300', Icon: Loader2 },
  done:       { label: 'Done',        className: 'bg-green-900/50 text-green-300', Icon: CheckCircle2 },
  error:      { label: 'Error',       className: 'bg-red-900/50 text-red-300',   Icon: XCircle },
};

export default function StatusBadge({ status }: { status: JobStatus }) {
  const { label, className, Icon } = CONFIG[status] ?? CONFIG.queued;
  return (
    <span className={clsx('flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium', className)}>
      <Icon size={12} className={status === 'generating' || status === 'extracting' ? 'animate-spin' : ''} />
      {label}
    </span>
  );
}
