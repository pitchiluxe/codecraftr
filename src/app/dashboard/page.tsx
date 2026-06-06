import { redirect }    from 'next/navigation';
import Link            from 'next/link';
import { db }          from '@/lib/db';
import { getSession }  from '@/lib/auth';
import { getLimits }   from '@/lib/planLimits';
import Navbar          from '@/components/Navbar';
import StatusBadge     from '@/components/ui/StatusBadge';
import {
  Upload, FileCode2, Clock, Wand2,
  GitBranch, ShieldCheck, ArrowRight, Layers, Lock,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const STEPS = [
  { icon: Upload,      title: 'Upload a design file',     desc: 'Drag in a Figma, Sketch, or XD JSON file — or paste a Figma URL.' },
  { icon: Wand2,       title: 'AI generates components',  desc: 'GPT-4o extracts every component and writes React, Vue & Svelte code.' },
  { icon: ShieldCheck, title: 'Review & audit',           desc: 'Inspect generated code, view accessibility warnings, check diffs.' },
  { icon: GitBranch,   title: 'Ship to GitHub',           desc: 'Push to a branch and open a PR automatically with one click.' },
];

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect('/login');

  const userId    = session.user.id;
  const firstName = session.user?.name?.split(' ')[0] ?? 'there';

  const dbUser = await db.user.findUnique({ where: { id: userId }, select: { plan: true } }).catch(() => null);
  const limits = getLimits(dbUser?.plan ?? 'free');
  const take   = limits.fileHistory === Infinity ? 50 : limits.fileHistory;

  let files: { id: string; filename: string; fileType: string; jobStatus: import('@prisma/client').JobStatus; uploadedAt: Date }[] = [];
  try {
    files = await db.designFile.findMany({
      where:   { userId },
      select:  { id: true, filename: true, fileType: true, jobStatus: true, uploadedAt: true },
      orderBy: { uploadedAt: 'desc' },
      take,
    });
  } catch { /* DB not connected */ }

  const done       = files.filter(f => f.jobStatus === 'done').length;
  const processing = files.filter(f => ['queued','extracting','generating'].includes(f.jobStatus)).length;
  const errors     = files.filter(f => f.jobStatus === 'error').length;

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 pt-24 pb-20">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {firstName} 👋
            </h1>
            <p className="text-zinc-400 text-sm mt-1">{session.user?.email}</p>
          </div>
          <Link
            href="/#upload"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-violet-900/30 w-full sm:w-auto"
          >
            <Upload size={15} /> New Upload
          </Link>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {[
            { label: 'Total files',  value: files.length,  color: 'text-white' },
            { label: 'Completed',    value: done,          color: 'text-green-400' },
            { label: 'Processing',   value: processing,    color: 'text-amber-400' },
            { label: 'Errors',       value: errors,        color: 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="rounded-xl bg-zinc-900/60 border border-zinc-800 px-5 py-4">
              <div className={`text-2xl font-bold mb-0.5 ${s.color}`}>{s.value}</div>
              <div className="text-xs text-zinc-500">{s.label}</div>
            </div>
          ))}
        </div>

        {files.length === 0 ? (
          /* ── Empty state: getting started guide ── */
          <div>
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-2xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
                <Layers size={28} className="text-violet-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">No files yet</h2>
              <p className="text-zinc-400 text-sm max-w-sm mx-auto">
                Upload your first design file and get production-ready code in minutes.
              </p>
              <Link
                href="/#upload"
                className="inline-flex items-center gap-2 mt-5 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
              >
                <Upload size={14} /> Upload now
              </Link>
            </div>

            <h3 className="text-zinc-300 font-semibold text-sm mb-4 uppercase tracking-wider">
              How to get started
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {STEPS.map((s, i) => (
                <div key={s.title} className="relative rounded-xl bg-zinc-900/60 border border-zinc-800 p-5">
                  <div className="absolute top-4 right-4 text-2xl font-black text-zinc-800 select-none">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center mb-3">
                    <s.icon size={16} className="text-violet-400" />
                  </div>
                  <div className="text-sm font-semibold text-zinc-100 mb-1">{s.title}</div>
                  <div className="text-xs text-zinc-500 leading-snug">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── Files list ── */
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-zinc-300 font-semibold text-sm uppercase tracking-wider">
                Your design files
              </h2>
              {limits.fileHistory !== Infinity && (
                <Link
                  href="/settings"
                  className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                >
                  <Lock size={11} /> Showing last {limits.fileHistory} files · Upgrade for full history
                </Link>
              )}
            </div>
            <div className="space-y-2">
              {files.map(file => (
                <Link
                  key={file.id}
                  href={`/preview/${file.id}`}
                  className="flex items-center gap-3 sm:gap-4 px-4 py-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900 transition-all group"
                >
                  <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                    <FileCode2 size={16} className="text-violet-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-zinc-100 truncate text-sm group-hover:text-white transition-colors">
                        {file.filename}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 uppercase font-mono flex-shrink-0">
                        {file.fileType}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-zinc-500 mt-0.5">
                      <Clock size={11} />
                      <span>{new Date(file.uploadedAt).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <StatusBadge status={file.jobStatus} />
                    <ArrowRight size={15} className="text-zinc-600 group-hover:text-zinc-400 transition-colors hidden sm:block" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
