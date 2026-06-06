'use client';

import { useState }  from 'react';
import { signIn }    from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link          from 'next/link';
import { toast }     from 'sonner';
import {
  Code2, Loader2, Eye, EyeOff, Github,
  Layers, Wand2, GitBranch, ShieldCheck, CheckCircle2,
} from 'lucide-react';
import StarField from '@/components/StarField';

const PERKS = [
  'Upload Figma, Sketch, or Adobe XD files',
  'Get React, Vue & Svelte components instantly',
  'Tailwind CSS — clean, typed, accessible code',
  'Push to GitHub with one click',
  'Version history & diff viewer',
  'Accessibility audit built in',
];

const FEATURES = [
  { icon: Layers,     title: 'Any design file',     desc: 'Figma JSON, Sketch, or XD — the AI understands all of them.' },
  { icon: Wand2,      title: 'AI-generated code',   desc: 'GPT-4o extracts components, maps Tailwind classes, and writes the code.' },
  { icon: GitBranch,  title: 'GitHub integration',  desc: 'Create a branch, commit components, and open a pull request automatically.' },
  { icon: ShieldCheck,title: 'Accessibility first', desc: 'ARIA attributes, color contrast, and focus order checked on every component.' },
];

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [show, setShow]       = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);

    const res  = await fetch('/api/auth/register', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) { toast.error(data.error ?? 'Registration failed'); setLoading(false); return; }

    await signIn('credentials', { email: form.email, password: form.password, redirect: false });
    setLoading(false);
    router.push('/dashboard');
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-12">
      <StarField />
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-radial from-violet-950/30 via-transparent to-transparent pointer-events-none" />

      {/* Centered card */}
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
            Free to start — no credit card
          </div>

          {/* Headline */}
          <h1 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-3">
            From design file<br />
            to <span className="text-violet-400">shipping code</span><br />
            in minutes
          </h1>

          <p className="text-zinc-400 text-sm leading-relaxed mb-7 max-w-sm">
            CodeCraftr reads your design files and writes production-ready components.
            No more hand-coding what you can already see.
          </p>

          {/* Perk checklist */}
          <ul className="space-y-2.5 mb-8">
            {PERKS.map(p => (
              <li key={p} className="flex items-center gap-2.5 text-sm text-zinc-300">
                <CheckCircle2 size={14} className="text-violet-400 flex-shrink-0" />
                {p}
              </li>
            ))}
          </ul>

          {/* Feature tiles */}
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map(f => (
              <div key={f.title} className="rounded-xl bg-zinc-800/50 border border-zinc-700/40 p-4">
                <f.icon size={14} className="text-violet-400 mb-2" />
                <div className="text-xs font-semibold text-zinc-100 mb-1">{f.title}</div>
                <div className="text-xs text-zinc-500 leading-snug">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right panel — form ── */}
        <div className="flex flex-col justify-center w-full lg:w-[420px] flex-shrink-0 bg-zinc-950 px-10 py-12 border-l border-zinc-800/50">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Code2 size={24} className="text-violet-400" />
            <span className="text-white font-bold text-xl">CodeCraftr</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">Create account</h2>
          <p className="text-zinc-400 text-sm mb-7">Free forever. No credit card required.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={set('name')}
                placeholder="Ada Lovelace"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={set('email')}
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
                  minLength={8}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 characters"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 pr-10 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  aria-label={show ? 'Hide' : 'Show'}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              Create free account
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
            Already have an account?{' '}
            <Link href="/login" className="text-violet-400 hover:underline">Sign in</Link>
          </p>
        </div>

      </div>
    </div>
  );
}
