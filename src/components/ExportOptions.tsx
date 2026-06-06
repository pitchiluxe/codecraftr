'use client';

import { useState } from 'react';
import { toast }    from 'sonner';
import { Github, Download, Loader2, GitBranch, Lock } from 'lucide-react';
import type { Framework } from '@/types';

interface Props {
  designFileId: string;
  framework:    Framework;
}

export default function ExportOptions({ designFileId, framework }: Props) {
  const [repo, setRepo]       = useState('');
  const [branch, setBranch]   = useState('design-sync');
  const [token, setToken]     = useState('');
  const [pushing, setPushing] = useState(false);

  const handleGitHubPush = async () => {
    if (!repo.trim())   { toast.error('Enter owner/repo'); return; }
    if (!token.trim())  { toast.error('Enter GitHub token'); return; }

    setPushing(true);
    try {
      const res  = await fetch('/api/github/push', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ designFileId, framework, repo: repo.trim(), branch: branch.trim(), accessToken: token }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error); return; }
      toast.success('Pushed to GitHub!');
      if (data.prUrl) window.open(data.prUrl, '_blank');
    } catch {
      toast.error('GitHub push failed');
    } finally {
      setPushing(false);
    }
  };

  const handleDownload = async () => {
    const res   = await fetch(`/api/snippets/${designFileId}`);
    const snips = await res.json() as Array<{ framework: string; code: string; componentId: string }>;
    const filtered = snips.filter(s => s.framework === framework);
    if (!filtered.length) { toast.error('No snippets to download'); return; }

    const lines: string[] = [];
    filtered.forEach(s => { lines.push(`// === ${s.componentId}.${framework === 'react' ? 'tsx' : framework === 'vue' ? 'vue' : 'svelte'} ===`, s.code, ''); });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `codecraftr-${framework}-${designFileId.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Download started');
  };

  return (
    <div className="space-y-6">
      {/* Download */}
      <div className="glass rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Download size={16} className="text-violet-400" />
          <h3 className="font-medium text-zinc-100">Download Bundle</h3>
        </div>
        <p className="text-sm text-zinc-400 mb-4">
          Download all generated {framework} components as a text bundle.
        </p>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium transition-colors"
        >
          <Download size={14} />
          Download {framework.charAt(0).toUpperCase() + framework.slice(1)} components
        </button>
      </div>

      {/* GitHub push */}
      <div className="glass rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Github size={16} className="text-zinc-300" />
          <h3 className="font-medium text-zinc-100">Push to GitHub</h3>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Repository (owner/repo)</label>
          <input
            value={repo}
            onChange={e => setRepo(e.target.value)}
            placeholder="acme/my-app"
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Branch</label>
          <div className="relative">
            <GitBranch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={branch}
              onChange={e => setBranch(e.target.value)}
              className="w-full pl-8 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            GitHub Personal Access Token
            <span className="ml-1 text-zinc-600">(not stored)</span>
          </label>
          <div className="relative">
            <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="ghp_..."
              className="w-full pl-8 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
        </div>

        <button
          onClick={handleGitHubPush}
          disabled={pushing}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {pushing ? <Loader2 size={14} className="animate-spin" /> : <Github size={14} />}
          {pushing ? 'Pushing…' : 'Push to GitHub'}
        </button>
      </div>
    </div>
  );
}
