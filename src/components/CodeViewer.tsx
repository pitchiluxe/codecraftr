'use client';

import { useState }       from 'react';
import { toast }          from 'sonner';
import { Copy, Check }    from 'lucide-react';
import type { CodeSnippet, Framework } from '@/types';

interface Props {
  snippet:   CodeSnippet | null;
  framework: Framework;
}

const LANG: Record<Framework, string> = { react: 'tsx', vue: 'vue', svelte: 'svelte' };

export default function CodeViewer({ snippet, framework }: Props) {
  const [copied, setCopied] = useState(false);

  if (!snippet) {
    return <p className="text-zinc-500 text-sm text-center py-12">Select a component to view its code.</p>;
  }

  const copyCode = async () => {
    await navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 font-mono uppercase">{LANG[framework]}</span>
          <span className="text-xs text-zinc-700">·</span>
          <span className="text-xs text-zinc-600 font-mono">{snippet.versionHash}</span>
        </div>
        <button
          onClick={copyCode}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
          aria-label="Copy code"
        >
          {copied ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <pre className="code-block p-4 text-xs leading-relaxed text-zinc-300 max-h-[480px] overflow-auto">
        <code>{snippet.code}</code>
      </pre>

      <div className="mt-2 flex items-center gap-4 text-xs text-zinc-600">
        <span>{snippet.code.split('\n').length} lines</span>
        <span>{new Blob([snippet.code]).size} bytes</span>
        <span>Generated {new Date(snippet.generatedAt).toLocaleString()}</span>
      </div>
    </div>
  );
}
