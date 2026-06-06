'use client';

import { useState }  from 'react';
import { signIn }    from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link          from 'next/link';
import { toast }     from 'sonner';
import {
  Code2, Loader2, Eye, EyeOff, Github,
  Layers, Wand2, GitBranch, ShieldCheck,
} from 'lucide-react';
import StarField from '@/components/StarField';

const FEATURES = [
  {
    icon:  Layers,
    title: 'Upload any design file',
    desc:  'Figma, Sketch, or Adobe XD — AI extracts every component automatically.',
  },
  {
    icon:  Wand2,
    title: 'Get production-ready code',
    desc:  'React, Vue, and Svelte with Tailwind CSS — clean, typed, accessible.',
  },
  {
    icon:  GitBranch,
    title: 'Push straight to GitHub',
    desc:  'One click creates a branch, commits components, and opens a PR.',
  },
  {
    icon:  ShieldCheck,
    title: 'Built-in accessibility audit',
    desc:  'ARIA labels, color contrast, and focus order checked on every component.',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow]         = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (res?.error) { toast.error('Invalid email or password'); return; }
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-12">
      <StarField />
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-radial from-violet-950/30 via-transparent to-transparent pointer-events-none" />

      {/* Centered card container */}
      <div className="relative w-full max-w-5xl flex rounded-2xl overflow-hidden border border-zinc-800/70 shadow-2xl shadow-black/50">

        {/* ── Left panel ── */}
        <div className="hidden lg:flex flex-col justify-center flex-1 bg-zinc-900/60 px-12 py-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-white hover:text-violet-300 transition-colors w-fit mb-10">
            <Code2 size={22} className="text-violet-400" />
            <span className="font-bold text-base">CodeCraftr</span>
          </Link>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-5 w-fit">
            <Wand2 size={11} />
            AI-Powered Design → Code
          </div>

          {/* Headline */}
          <h1 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-3">
            Turn designs into<br />
            <span className="text-violet-400">production code</span><br />
            in minutes
          </h1>

          <p className="text-zinc-400 text-sm leading-relaxed mb-8 max-w-sm">
            Upload a Figma, Sketch, or Adobe XD file and get clean React, Vue, or Svelte
            components with Tailwind CSS — instantly.
          </p>

          {/* Feature list */}
          <ul className="space-y-4 mb-10">
            {FEATURES.map(f => (
              <li key={f.title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <f.icon size={14} className="text-violet-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-100 mb-0.5">{f.title}</div>
                  <div className="text-xs text-zinc-400 leading-snug">{f.desc}</div>
                </div>
              </li>
            ))}
          </ul>

          {/* Testimonial */}
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700/40 px-5 py-4">
            <p className="text-sm text-zinc-300 italic leading-relaxed mb-3">
              "What used to take our team a full sprint now takes an afternoon. CodeCraftr is
              the bridge between design and engineering we always needed."
            </p>
            <div className="flex items-center gap-2.5">
              <img
                src="/Erick.png"
                alt="Erick Omari"
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div>
                <div className="text-xs font-semibold text-zinc-200">Erick Omari</div>
                <div className="text-xs text-zinc-500">Lead Frontend Engineer</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right panel — form ── */}
        <div className="flex flex-col justify-center w-full lg:w-[420px] flex-shrink-0 bg-zinc-950 px-10 py-12 border-l border-zinc-800/50">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Code2 size={24} className="text-violet-400" />
            <span className="text-white font-bold text-xl">CodeCraftr</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
          <p className="text-zinc-400 text-sm mb-7">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 pr-10 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              Sign in
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-zinc-950 px-3 text-xs text-zinc-500">or</span>
            </div>
          </div>

          <button
            onClick={() => signIn('github', { callbackUrl: '/dashboard' })}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium border border-zinc-700 transition-colors"
          >
            <Github size={16} />
            Continue with GitHub
          </button>

          <p className="text-center text-xs text-zinc-500 mt-6">
            No account?{' '}
            <Link href="/signup" className="text-violet-400 hover:underline">Create one free</Link>
          </p>
        </div>

      </div>
    </div>
  );
}
