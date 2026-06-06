import { redirect } from 'next/navigation';
import Link          from 'next/link';
import Navbar        from '@/components/Navbar';
import StarField     from '@/components/StarField';
import { getSession } from '@/lib/auth';
import {
  Layers, Zap, GitBranch, Eye, ShieldCheck, Globe,
  Upload, Wand2, Rocket, ArrowRight, CheckCircle2, Bot,
} from 'lucide-react';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Upload,
    title: 'Upload your design',
    desc: 'Drag in a Figma, Sketch, or Adobe XD file — or paste a Figma URL with your API token.',
  },
  {
    step: '02',
    icon: Wand2,
    title: 'AI generates code',
    desc: 'GPT-4o extracts every component, maps Tailwind classes, and writes clean TypeScript.',
  },
  {
    step: '03',
    icon: Rocket,
    title: 'Ship to production',
    desc: 'Download a ZIP or push directly to GitHub with a branch, commit, and pull request.',
  },
];

const FEATURES = [
  { icon: Layers,      title: 'Component Extraction',   desc: 'Automatically detect and extract reusable UI components with props, styles, and hierarchy.' },
  { icon: Zap,         title: 'AI Code Generation',     desc: 'GPT-4o multimodal model translates design pixels into clean TypeScript + Tailwind CSS.' },
  { icon: Globe,       title: 'Cross-Framework Export', desc: 'One upload → production-ready React (TSX), Vue (SFC), and Svelte components.' },
  { icon: ShieldCheck, title: 'Accessibility Audit',    desc: 'WCAG 2.1 compliance checks surface ARIA issues, contrast failures, and focus order problems.' },
  { icon: Eye,         title: 'Live Diff Viewer',        desc: 'Version every generation. See exactly what changed between design revisions.' },
  { icon: GitBranch,   title: 'GitHub Integration',     desc: 'Push generated code to any repo/branch or open a PR automatically with one click.' },
];

const PLANS = [
  {
    name: 'Free', price: '$0', period: 'forever',
    color: 'border-zinc-700',
    features: ['5 design files / month', 'React export', 'Accessibility audit', 'File history (last 5)'],
    cta: 'Get started free', href: '/signup', style: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
  },
  {
    name: 'Pro', price: '$12', period: '/ month',
    color: 'border-violet-500 ring-1 ring-violet-500/30',
    badge: 'Most popular',
    features: ['Unlimited files', 'React + Vue + Svelte', 'GitHub push + auto-PR', 'Diff viewer', 'Priority AI'],
    cta: 'Start Pro trial', href: '/signup?plan=pro', style: 'bg-violet-600 hover:bg-violet-500 text-white',
  },
  {
    name: 'Team', price: '$49', period: '/ month',
    color: 'border-zinc-700',
    features: ['Everything in Pro', 'Up to 10 members', 'Shared workspace', 'SSO / GitHub Org', 'Dedicated support'],
    cta: 'Contact us', href: 'mailto:hello@codecraftr.dev', style: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
  },
];

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const session = await getSession();
  if (session?.user?.id) redirect('/dashboard');
  return (
    <div className="min-h-screen bg-zinc-950 relative overflow-x-hidden">
      <StarField />
      <div className="absolute inset-0 bg-gradient-radial from-violet-950/25 via-transparent to-transparent pointer-events-none" />

      <Navbar />

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-20 px-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm mb-8 animate-fade-in">
          <Zap size={13} />
          <span>AI-Powered Design → Code Pipeline</span>
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6 animate-slide-up leading-tight">
          <span className="text-white">Turn designs into </span>
          <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
            production code
          </span>
        </h1>

        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 animate-slide-up">
          Upload a Figma, Sketch, or XD file. Get React, Vue, and Svelte components
          with Tailwind CSS — in seconds. Accessible, typed, ready to ship.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 animate-slide-up">
          <Link
            href="/signup"
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-base transition-colors shadow-lg shadow-violet-900/40"
          >
            Get started free <ArrowRight size={16} />
          </Link>
          <Link
            href="/docs"
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl border border-zinc-700 hover:border-zinc-500 text-zinc-300 font-medium text-base transition-colors"
          >
            View docs
          </Link>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap justify-center gap-6 text-sm text-zinc-500">
          {['Free to start', 'No credit card', 'React · Vue · Svelte', 'WCAG 2.1', 'GitHub push'].map(b => (
            <span key={b} className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-violet-500" /> {b}
            </span>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="relative max-w-5xl mx-auto px-4 pb-24">
        <h2 className="text-3xl font-bold text-center text-white mb-3">How it works</h2>
        <p className="text-zinc-400 text-center mb-14">From design file to production code in three steps</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((s, i) => (
            <div key={s.step} className="relative flex flex-col items-center text-center p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800/60">
              {i < HOW_IT_WORKS.length - 1 && (
                <div className="hidden md:block absolute top-12 -right-3 text-zinc-600 z-10">
                  <ArrowRight size={20} />
                </div>
              )}
              <div className="text-5xl font-black text-zinc-800 mb-4 select-none">{s.step}</div>
              <div className="w-12 h-12 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center mb-4">
                <s.icon size={22} className="text-violet-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="relative max-w-6xl mx-auto px-4 pb-24">
        <h2 className="text-3xl font-bold text-center text-white mb-3">Everything you need</h2>
        <p className="text-zinc-400 text-center mb-14">From pixel-perfect designs to commit-ready code</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(f => (
            <div key={f.title} className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/60 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center mb-4">
                <f.icon size={18} className="text-violet-400" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI Assistant ── */}
      <section className="relative max-w-5xl mx-auto px-4 pb-24">
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/30 via-zinc-900/60 to-zinc-900/60 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {/* Left */}
            <div className="p-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-6">
                <Bot size={11} /> Built-in AI Assistant
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                Get help instantly,<br />right inside the app
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Every CodeCraftr account comes with a trained AI assistant that knows everything
                about the platform — available 24/7 in your dashboard.
              </p>
              <ul className="space-y-2.5 mb-8">
                {[
                  'Step-by-step upload guidance',
                  'Explains your generated code',
                  'Troubleshoots errors in real time',
                  'GitHub push walkthrough',
                  'Answers questions about Figma exports',
                  'Accessibility audit explanations',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-300">
                    <CheckCircle2 size={13} className="text-violet-400 flex-shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
              >
                Try it free <ArrowRight size={14} />
              </Link>
            </div>

            {/* Right — bot preview */}
            <div className="flex items-center justify-center p-8 border-t md:border-t-0 md:border-l border-violet-500/10">
              <div className="w-full max-w-xs rounded-2xl border border-zinc-700/60 bg-zinc-950 shadow-2xl overflow-hidden">
                {/* Chat header */}
                <div className="flex items-center gap-2.5 px-4 py-3 border-b border-zinc-800 bg-zinc-900/80">
                  <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
                    <Bot size={13} className="text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">CodeCraftr AI</div>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      <span className="text-[10px] text-zinc-400">Online</span>
                    </div>
                  </div>
                </div>
                {/* Preview messages */}
                <div className="px-4 py-4 space-y-3">
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
                      <Bot size={11} className="text-white" />
                    </div>
                    <div className="bg-zinc-800 rounded-xl rounded-tl-sm px-3 py-2 text-xs text-zinc-200 max-w-[85%]">
                      Hi! I can help you get started. What would you like to do?
                    </div>
                  </div>
                  <div className="flex gap-2 flex-row-reverse">
                    <div className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
                      <Wand2 size={11} className="text-zinc-300" />
                    </div>
                    <div className="bg-violet-600 rounded-xl rounded-tr-sm px-3 py-2 text-xs text-white max-w-[85%]">
                      How do I upload a Figma file?
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
                      <Bot size={11} className="text-white" />
                    </div>
                    <div className="bg-zinc-800 rounded-xl rounded-tl-sm px-3 py-2 text-xs text-zinc-200 max-w-[85%]">
                      Go to Dashboard → New Upload, then paste your Figma URL + personal access token. I'll walk you through each step! 🚀
                    </div>
                  </div>
                </div>
                {/* Input bar */}
                <div className="px-3 pb-3">
                  <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2">
                    <span className="text-xs text-zinc-600 flex-1">Ask me anything…</span>
                    <div className="w-5 h-5 rounded-md bg-violet-600 flex items-center justify-center">
                      <ArrowRight size={10} className="text-white" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="relative max-w-5xl mx-auto px-4 pb-24">
        <h2 className="text-3xl font-bold text-center text-white mb-3">Simple, honest pricing</h2>
        <p className="text-zinc-400 text-center mb-14">Start free. Upgrade when you need more.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map(p => (
            <div key={p.name} className={`relative flex flex-col p-7 rounded-2xl bg-zinc-900/60 border ${p.color}`}>
              {p.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-violet-600 text-white text-xs font-semibold">
                  {p.badge}
                </div>
              )}
              <div className="mb-4">
                <div className="text-sm font-semibold text-zinc-400 mb-1">{p.name}</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">{p.price}</span>
                  <span className="text-zinc-400 text-sm">{p.period}</span>
                </div>
              </div>
              <ul className="space-y-2 mb-6 flex-1">
                {p.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                    <CheckCircle2 size={13} className="text-violet-400 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={p.href} className={`text-center py-2.5 rounded-lg text-sm font-medium transition-colors ${p.style}`}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-zinc-500 text-sm mt-8">
          See full feature comparison on the{' '}
          <Link href="/pricing" className="text-violet-400 hover:underline">Pricing page</Link>
        </p>
      </section>

      {/* ── CTA ── */}
      <section className="relative max-w-3xl mx-auto px-4 pb-28 text-center">
        <div className="p-10 rounded-2xl border border-violet-500/20 bg-violet-500/5">
          <h2 className="text-3xl font-bold text-white mb-3">Ready to ship faster?</h2>
          <p className="text-zinc-400 mb-8">Join developers who turn design files into code in minutes, not days.</p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors"
          >
            Start for free <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-zinc-800 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
          <span>© 2025 CodeCraftr. AI-powered design-to-code.</span>
          <div className="flex gap-6">
            <Link href="/docs"    className="hover:text-zinc-300 transition-colors">Docs</Link>
            <Link href="/pricing" className="hover:text-zinc-300 transition-colors">Pricing</Link>
            <Link href="/login"   className="hover:text-zinc-300 transition-colors">Login</Link>
            <Link href="/signup"  className="hover:text-zinc-300 transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
