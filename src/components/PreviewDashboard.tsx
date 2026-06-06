'use client';

import { useState, useMemo } from 'react';
import Link                  from 'next/link';
import { clsx }              from 'clsx';
import type { CodeSnippet, Framework } from '@/types';
import CodeViewer            from './CodeViewer';
import DiffViewer            from './DiffViewer';
import ExportOptions         from './ExportOptions';
import AccessibilityPanel    from './AccessibilityPanel';
import { Code2, GitCompare, ShieldCheck, Download, Lock, ArrowUpRight } from 'lucide-react';

interface Props {
  designFileId:       string;
  initialSnippets:    CodeSnippet[];
  allowedFrameworks?: Framework[];
  canDiff?:           boolean;
  canGitHub?:         boolean;
}

const ALL_FRAMEWORKS: { value: Framework; label: string; color: string }[] = [
  { value: 'react',  label: 'React',  color: 'text-sky-400'    },
  { value: 'vue',    label: 'Vue',    color: 'text-green-400'  },
  { value: 'svelte', label: 'Svelte', color: 'text-orange-400' },
];

const TABS = [
  { id: 'code',   label: 'Code',          Icon: Code2       },
  { id: 'diff',   label: 'Diff',          Icon: GitCompare  },
  { id: 'a11y',   label: 'Accessibility', Icon: ShieldCheck },
  { id: 'export', label: 'Export',        Icon: Download    },
] as const;
type TabId = typeof TABS[number]['id'];

function UpgradeGate({ feature }: { feature: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 text-center px-6">
      <div className="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
        <Lock size={20} className="text-zinc-500" />
      </div>
      <div>
        <div className="text-white font-semibold mb-1">{feature} requires Pro</div>
        <div className="text-zinc-400 text-sm max-w-xs">
          Upgrade your plan to unlock this feature and get unlimited access.
        </div>
      </div>
      <Link
        href="/settings"
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
      >
        Upgrade to Pro <ArrowUpRight size={13} />
      </Link>
    </div>
  );
}

export default function PreviewDashboard({
  designFileId,
  initialSnippets,
  allowedFrameworks = ['react', 'vue', 'svelte'],
  canDiff           = true,
  canGitHub         = true,
}: Props) {
  const [framework, setFramework]           = useState<Framework>(allowedFrameworks[0] ?? 'react');
  const [tab, setTab]                       = useState<TabId>('code');
  const [activeSnippetIdx, setActiveSnippetIdx] = useState(0);

  const snippets = useMemo(
    () => initialSnippets.filter(s => s.framework === framework),
    [initialSnippets, framework],
  );

  const uniqueComponents = useMemo(() => {
    const seen = new Map<string, CodeSnippet>();
    snippets.forEach(s => { if (!seen.has(s.componentId)) seen.set(s.componentId, s); });
    return [...seen.values()];
  }, [snippets]);

  const activeSnippet = uniqueComponents[activeSnippetIdx] ?? null;
  const violations    = activeSnippet?.metadata?.accessibility_violations ?? [];

  return (
    <div className="animate-fade-in space-y-4">
      {/* Framework switcher */}
      <div className="flex gap-2 p-1 rounded-lg bg-zinc-900 border border-zinc-800 w-fit flex-wrap">
        {ALL_FRAMEWORKS.map(f => {
          const locked = !allowedFrameworks.includes(f.value);
          return (
            <button
              key={f.value}
              onClick={() => { if (!locked) { setFramework(f.value); setActiveSnippetIdx(0); } }}
              title={locked ? 'Requires Pro plan' : undefined}
              className={clsx(
                'flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
                locked
                  ? 'text-zinc-700 cursor-not-allowed'
                  : framework === f.value
                    ? 'bg-zinc-700 text-white'
                    : 'text-zinc-500 hover:text-zinc-200',
              )}
            >
              {locked && <Lock size={11} className="text-zinc-600" />}
              <span className={!locked && framework === f.value ? f.color : ''}>{f.label}</span>
              {locked && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-400 font-semibold ml-0.5">Pro</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Upgrade banner for free users */}
      {allowedFrameworks.length < 3 && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <div className="flex items-center gap-2 text-sm text-violet-300">
            <Lock size={13} /> Vue & Svelte export requires Pro plan
          </div>
          <Link
            href="/settings"
            className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-200 font-medium transition-colors"
          >
            Upgrade <ArrowUpRight size={11} />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Component list */}
        <div className="lg:col-span-1 glass rounded-xl p-3 space-y-1 max-h-[600px] overflow-y-auto">
          <p className="text-xs text-zinc-500 uppercase tracking-wider px-2 pb-2">
            Components ({uniqueComponents.length})
          </p>
          {uniqueComponents.length === 0 && (
            <p className="text-xs text-zinc-600 px-2">No components generated.</p>
          )}
          {uniqueComponents.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setActiveSnippetIdx(i)}
              className={clsx(
                'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                activeSnippetIdx === i
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100',
              )}
            >
              <span className="truncate block">{s.component?.name ?? s.componentId.slice(0, 8)}</span>
              <span className="text-xs text-zinc-600">{s.versionHash}</span>
            </button>
          ))}
        </div>

        {/* Main panel */}
        <div className="lg:col-span-3 glass rounded-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-zinc-800 flex-wrap">
            {TABS.map(({ id, label, Icon }) => {
              const tabLocked = (id === 'diff' && !canDiff) || (id === 'export' && !canGitHub);
              return (
                <button
                  key={id}
                  onClick={() => !tabLocked && setTab(id)}
                  title={tabLocked ? 'Requires Pro plan' : undefined}
                  className={clsx(
                    'flex items-center gap-1.5 px-4 py-3 text-sm transition-colors',
                    tabLocked
                      ? 'text-zinc-700 cursor-not-allowed'
                      : tab === id
                        ? 'text-violet-300 border-b-2 border-violet-500 bg-violet-500/5'
                        : 'text-zinc-500 hover:text-zinc-300',
                  )}
                >
                  {tabLocked ? <Lock size={13} /> : <Icon size={14} />}
                  {label}
                  {tabLocked && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-400 font-semibold">Pro</span>
                  )}
                  {id === 'a11y' && violations.length > 0 && (
                    <span className="ml-1 text-xs bg-red-500/20 text-red-400 rounded-full px-1.5 py-0.5">
                      {violations.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 min-h-[400px]">
            {tab === 'code' && <CodeViewer snippet={activeSnippet} framework={framework} />}
            {tab === 'diff' && (
              canDiff
                ? <DiffViewer designFileId={designFileId} framework={framework} />
                : <UpgradeGate feature="Diff viewer" />
            )}
            {tab === 'a11y' && <AccessibilityPanel violations={violations} />}
            {tab === 'export' && (
              canGitHub
                ? <ExportOptions designFileId={designFileId} framework={framework} />
                : <UpgradeGate feature="GitHub push & export" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
