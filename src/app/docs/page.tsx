import type { Metadata }  from 'next';
import Link               from 'next/link';
import Navbar             from '@/components/Navbar';
import {
  Upload, Cpu, Code2, GitBranch, ShieldCheck, Eye,
  CheckCircle2, ArrowRight, Terminal, FileJson, Figma,
  Zap, Globe, BookOpen,
} from 'lucide-react';

export const metadata: Metadata = {
  title:       'Documentation – CodeCraftr',
  description: 'Learn how to use CodeCraftr to convert Figma, Sketch, and Adobe XD designs into React, Vue, and Svelte components.',
};

const steps = [
  {
    num:   '01',
    icon:  Upload,
    title: 'Upload your design',
    desc:  'Drag-and-drop a Figma JSON export, .sketch, or .xd file — or paste a Figma URL with your personal access token. Max 10 MB.',
    code:  `# Via Figma URL
curl -X POST https://app.codecraftr.dev/api/upload \\
  -F "figmaUrl=https://www.figma.com/file/abc123/MyApp" \\
  -F "figmaToken=figd_..."`,
  },
  {
    num:   '02',
    icon:  Cpu,
    title: 'AI extracts components',
    desc:  'GPT-4o parses the design tree — frames, components, icons, text layers — and maps every visual property to a semantic component model.',
    code:  `// Internal component model (auto-generated)
{
  "name": "PrimaryButton",
  "type": "component",
  "tailwind_classes": ["bg-violet-600", "px-4", "py-2", "rounded-lg"],
  "props": { "label": "string", "disabled": "boolean" },
  "accessibility_notes": ["Add aria-label when icon-only"]
}`,
  },
  {
    num:   '03',
    icon:  Code2,
    title: 'Get production code',
    desc:  'Choose React (TSX), Vue (SFC), or Svelte. Components are generated with TypeScript types, Tailwind utilities, and ARIA attributes.',
    code:  `// Generated React component
export interface PrimaryButtonProps {
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}

export default function PrimaryButton({ label, disabled, onClick }: PrimaryButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="bg-violet-600 px-4 py-2 rounded-lg text-white font-medium hover:bg-violet-500 disabled:opacity-50"
      aria-disabled={disabled}
    >
      {label}
    </button>
  );
}`,
  },
  {
    num:   '04',
    icon:  GitBranch,
    title: 'Push to GitHub',
    desc:  'Enter your GitHub repo, branch, and personal access token. CodeCraftr commits all generated components and optionally opens a PR.',
    code:  `// POST /api/github/push
{
  "designFileId": "df_abc123",
  "framework":    "react",
  "repo":         "acme/web-ui",
  "branch":       "design-sync",
  "accessToken":  "ghp_..."
}`,
  },
];

const features = [
  { icon: ShieldCheck, title: 'WCAG 2.1 Accessibility', desc: 'Every generated component is audited for aria attributes, color contrast, and keyboard navigation. Violations are flagged with fix suggestions.' },
  { icon: Eye,         title: 'Version Diff Viewer',    desc: 'Upload a revised design and the diff viewer shows exactly which lines changed — added in green, removed in red — across all frameworks.' },
  { icon: Globe,       title: 'Three frameworks at once', desc: 'One upload produces React, Vue, and Svelte outputs simultaneously. Switch between them in the preview dashboard without re-uploading.' },
  { icon: Zap,         title: 'Live SSE processing',    desc: 'A real-time progress bar streams extraction and generation status over Server-Sent Events so you always know what the AI is doing.' },
];

const faqs = [
  { q: 'Which design tools are supported?', a: 'Figma (via REST API or JSON export), Sketch (.sketch exported as JSON), and Adobe XD (.xd). Figma direct import gives the best results.' },
  { q: 'What AI model powers code generation?', a: 'By default, OpenAI GPT-4o via OpenRouter. You can swap the model in .env.local by changing ANTHROPIC_MODEL.' },
  { q: 'Are my design files stored?', a: 'Design content is stored in your own PostgreSQL database. You control the data. We never send designs to third parties beyond the AI API call.' },
  { q: 'Can I add my own framework?', a: 'Yes. Add a new prompt template in src/lib/aiPipeline.ts and extend the Framework enum in prisma/schema.prisma. The plugin system is documented in the roadmap.' },
  { q: 'What is the free plan limit?', a: 'Free accounts can process 5 design files per month across all frameworks. Pro unlocks unlimited files and priority AI processing.' },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-12 px-4 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm mb-5">
          <BookOpen size={14} />
          Documentation
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          From pixels to <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">production code</span>
        </h1>
        <p className="text-zinc-400 text-lg mb-6">
          Everything you need to know to go from a Figma file to a committed React component in under 2 minutes.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/#upload" className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors">
            <Upload size={15} /> Try it now
          </Link>
          <Link href="/pricing" className="px-5 py-2.5 rounded-lg border border-zinc-700 hover:border-zinc-500 text-zinc-300 text-sm font-medium transition-colors">
            See pricing
          </Link>
        </div>
      </section>

      {/* Pipeline diagram */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="glass rounded-2xl p-6 md:p-8">
          <h2 className="text-lg font-semibold text-white mb-6 text-center">How the pipeline works</h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-0">
            {[
              { icon: Figma,     label: 'Design file',      sub: 'Figma / Sketch / XD',   color: 'bg-pink-500/20 text-pink-300'   },
              { icon: FileJson,  label: 'Normalise',        sub: 'JSON design tree',       color: 'bg-blue-500/20 text-blue-300'   },
              { icon: Cpu,       label: 'AI extraction',    sub: 'Component model',        color: 'bg-violet-500/20 text-violet-300'},
              { icon: Code2,     label: 'Code generation',  sub: 'React / Vue / Svelte',   color: 'bg-purple-500/20 text-purple-300'},
              { icon: GitBranch, label: 'GitHub push',      sub: 'Commit + PR',            color: 'bg-green-500/20 text-green-300'  },
            ].map((item, i, arr) => (
              <div key={item.label} className="flex flex-col md:flex-row items-center">
                <div className={`flex flex-col items-center px-5 py-4 rounded-xl ${item.color} border border-white/10 min-w-[120px] text-center`}>
                  <item.icon size={22} className="mb-1.5" />
                  <span className="text-xs font-semibold">{item.label}</span>
                  <span className="text-[10px] opacity-70 mt-0.5">{item.sub}</span>
                </div>
                {i < arr.length - 1 && (
                  <ArrowRight size={16} className="text-zinc-600 my-2 md:my-0 md:mx-2 rotate-90 md:rotate-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step-by-step */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <h2 className="text-3xl font-bold text-white mb-2">Step-by-step guide</h2>
        <p className="text-zinc-400 mb-10">Follow these four steps to go from design to deployed code.</p>

        <div className="space-y-8">
          {steps.map(step => (
            <div key={step.num} className="glass rounded-2xl p-6 md:p-8">
              <div className="flex items-start gap-4 mb-5">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <step.icon size={20} className="text-violet-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-violet-400">{step.num}</span>
                    <h3 className="font-semibold text-white text-lg">{step.title}</h3>
                  </div>
                  <p className="text-zinc-400 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
              <pre className="code-block p-4 text-xs text-zinc-300 overflow-x-auto leading-relaxed">
                <code>{step.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>

      {/* Features detail */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-3xl font-bold text-white mb-2">Key features</h2>
        <p className="text-zinc-400 mb-10">Built-in tools that ship with every account.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map(f => (
            <div key={f.title} className="glass rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <f.icon size={18} className="text-violet-400" />
                </div>
                <h3 className="font-semibold text-zinc-100">{f.title}</h3>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* API reference */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <h2 className="text-3xl font-bold text-white mb-2">API Reference</h2>
        <p className="text-zinc-400 mb-8">All endpoints accept and return JSON unless otherwise noted.</p>

        <div className="space-y-3">
          {[
            { method: 'POST', path: '/api/upload',         desc: 'Upload a design file or provide a Figma URL. Returns designFileId. Processing is async.',          body: 'multipart/form-data: file | figmaUrl + figmaToken' },
            { method: 'GET',  path: '/api/events?id=:id',  desc: 'Server-Sent Events stream for job progress (queued → extracting → generating → done).',          body: 'text/event-stream — no body' },
            { method: 'GET',  path: '/api/snippets/:id',   desc: 'Get all generated code snippets for a design file, including component metadata.',               body: '— returns CodeSnippet[]' },
            { method: 'POST', path: '/api/diff',           desc: 'Get the latest diff log between the two most recent generations for a given framework.',         body: '{ designFileId, framework }' },
            { method: 'POST', path: '/api/github/push',    desc: 'Push all snippets for a framework to a GitHub repo. Creates a PR if branch ≠ default.',         body: '{ designFileId, framework, repo, branch, accessToken }' },
            { method: 'GET',  path: '/api/design-files',   desc: 'List all design files for the current user (auth required).',                                    body: '— returns DesignFile[]' },
          ].map(ep => (
            <div key={ep.path} className="glass rounded-xl p-4 flex flex-col md:flex-row md:items-start gap-3">
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${ep.method === 'GET' ? 'bg-green-900/50 text-green-300' : 'bg-blue-900/50 text-blue-300'}`}>
                  {ep.method}
                </span>
                <code className="text-xs text-violet-300 font-mono">{ep.path}</code>
              </div>
              <div className="flex-1">
                <p className="text-sm text-zinc-300">{ep.desc}</p>
                <p className="text-xs text-zinc-600 mt-1 font-mono">{ep.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 pb-24">
        <h2 className="text-3xl font-bold text-white mb-8">FAQ</h2>
        <div className="space-y-4">
          {faqs.map(faq => (
            <div key={faq.q} className="glass rounded-xl p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={16} className="text-violet-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-zinc-100 font-medium mb-1.5">{faq.q}</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">{faq.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 pb-24 text-center">
        <div className="glass rounded-2xl p-10">
          <Terminal size={36} className="mx-auto text-violet-400 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Ready to ship faster?</h2>
          <p className="text-zinc-400 mb-6">Turn your next Figma file into a React codebase in minutes.</p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium transition-colors"
          >
            Start for free <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-zinc-800 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
          <span>© 2025 CodeCraftr</span>
          <div className="flex gap-6">
            <Link href="/docs"    className="hover:text-zinc-300 transition-colors">Docs</Link>
            <Link href="/pricing" className="hover:text-zinc-300 transition-colors">Pricing</Link>
            <Link href="/login"   className="hover:text-zinc-300 transition-colors">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
