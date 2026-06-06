import { redirect }   from 'next/navigation';
import Link           from 'next/link';
import { db }         from '@/lib/db';
import { getSession } from '@/lib/auth';
import Navbar         from '@/components/Navbar';
import {
  CreditCard, Zap, Users, Sparkles, User,
  CheckCircle2, ArrowUpRight, Calendar, Clock,
  ShieldCheck, GitBranch, Globe, Lock,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function StripeComingSoon() {
  return (
    <div className="rounded-xl border border-dashed border-zinc-700 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Stripe wordmark placeholder */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#635BFF]/15 border border-[#635BFF]/30">
            <svg viewBox="0 0 60 25" className="h-4 w-auto fill-[#635BFF]" aria-label="Stripe">
              <path d="M59.64 14.28h-8.06v-1.83c0-.72.57-1.13 1.5-1.13 1.3 0 2.93.4 4.23 1.1V6.54C55.94 5.83 54.38 5.5 52.5 5.5c-3.96 0-6.6 2.07-6.6 5.53 0 5.39 7.42 4.52 7.42 6.84 0 .85-.74 1.12-1.77 1.12-1.53 0-3.5-.63-5.04-1.48v5.86c1.7.73 3.42 1.04 5.04 1.04 4.04 0 6.82-2 6.82-5.56.02-5.83-7.46-4.78-7.46-6.87 0-.63.52-.97 1.38-.97 1.2 0 2.72.46 3.89 1.14l.46-3.91zM36.72 5.85L32.8 24.5h-5.42l-1.56-8.18-1.6 8.18h-5.4L15.2 5.85h5.3l2.13 11.3 1.7-11.3h4.82l1.74 11.3 2.08-11.3h4.75zM10.22 7.6c0-1.73 1.4-2.4 3.3-2.4 2.95 0 6.65.9 9.3 2.5V1.75C20.3.65 17.77.15 15.22.15 8.58.15 4.3 3.58 4.3 7.88c0 8.3 11.44 6.96 11.44 10.54 0 1.3-1.13 1.72-2.72 1.72-2.35 0-5.4-.97-7.77-2.28v5.95c2.66 1.12 5.36 1.6 7.77 1.6 6.2 0 10.47-3.08 10.47-8.56C23.5 8.4 10.22 9.5 10.22 7.6z"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-zinc-200">Payment method</span>
        </div>
        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-medium">
          Coming soon
        </span>
      </div>

      {/* Fake card input */}
      <div className="space-y-2 opacity-50 pointer-events-none select-none">
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700">
          <CreditCard size={14} className="text-zinc-500 flex-shrink-0" />
          <span className="text-sm text-zinc-500 tracking-widest">•••• •••• •••• ••••</span>
          <span className="ml-auto text-xs text-zinc-600">MM / YY</span>
        </div>
      </div>

      <button
        disabled
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-500 text-sm font-medium cursor-not-allowed"
      >
        <Lock size={13} /> Add payment method — Stripe coming soon
      </button>
    </div>
  );
}

type PlanTier = 'free' | 'pro' | 'team';

const PLAN_META: Record<PlanTier, {
  label: string;
  price: number;
  period: string;
  color: string;
  badge: string;
  icon: React.ElementType;
  features: string[];
  nextPlan: { label: string; href: string } | null;
}> = {
  free: {
    label:   'Free',
    price:   0,
    period:  'forever',
    color:   'from-zinc-600 to-zinc-700',
    badge:   'bg-zinc-700 text-zinc-300',
    icon:    Sparkles,
    features: [
      '5 design files / month',
      'React export',
      'Accessibility audit',
      'File history (last 5)',
    ],
    nextPlan: { label: 'Upgrade to Pro — $12/mo', href: '/pricing' },
  },
  pro: {
    label:   'Pro',
    price:   12,
    period:  '/ month',
    color:   'from-violet-600 to-purple-700',
    badge:   'bg-violet-500/20 text-violet-300 border border-violet-500/30',
    icon:    Zap,
    features: [
      'Unlimited design files',
      'React + Vue + Svelte',
      'GitHub push + auto-PR',
      'Version diff viewer',
      'Full file history',
      'Priority AI processing',
    ],
    nextPlan: { label: 'Upgrade to Team — $49/mo', href: '/pricing' },
  },
  team: {
    label:   'Team',
    price:   49,
    period:  '/ month',
    color:   'from-indigo-600 to-violet-700',
    badge:   'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
    icon:    Users,
    features: [
      'Everything in Pro',
      'Up to 10 team members',
      'Shared file workspace',
      'SSO / GitHub Org login',
      'Custom AI model',
      'Webhooks & Figma live sync',
      'Dedicated support',
      'SLA 99.9% uptime',
    ],
    nextPlan: null,
  },
};

function getNextPaymentDate(createdAt: Date, plan: PlanTier): string | null {
  if (plan === 'free') return null;
  // Billing cycles from account creation date
  const now      = new Date();
  const anchor   = new Date(createdAt);
  let   next     = new Date(anchor);
  next.setMonth(next.getMonth() + 1);
  while (next <= now) next.setMonth(next.getMonth() + 1);
  return next.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function daysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default async function SettingsPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect('/login');

  const user = await db.user.findUnique({
    where:  { id: session.user.id },
    select: { name: true, email: true, plan: true, createdAt: true },
  });
  if (!user) redirect('/login');

  const plan     = (user.plan ?? 'free') as PlanTier;
  const meta     = PLAN_META[plan];
  const PlanIcon = meta.icon;
  const nextDate = getNextPaymentDate(user.createdAt, plan);
  const days     = nextDate ? daysUntil(nextDate) : null;

  const fileCount = await db.designFile.count({ where: { userId: session.user.id } });

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-20">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Settings & Billing</h1>
          <p className="text-zinc-400 text-sm mt-1">Manage your subscription and account details</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left column ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Current plan card */}
            <div className="rounded-2xl border border-zinc-800 overflow-hidden">
              <div className={`bg-gradient-to-r ${meta.color} p-6`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <PlanIcon size={20} className="text-white" />
                    </div>
                    <div>
                      <div className="text-white font-bold text-lg">{meta.label} Plan</div>
                      <div className="text-white/70 text-sm">
                        {meta.price === 0
                          ? 'Free forever'
                          : `$${meta.price} ${meta.period}`}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${meta.badge}`}>
                    Active
                  </span>
                </div>
              </div>

              <div className="bg-zinc-900/60 border-t border-zinc-800 p-6">
                <h3 className="text-sm font-semibold text-zinc-300 mb-4">Included features</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {meta.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                      <CheckCircle2 size={13} className="text-violet-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {meta.nextPlan && (
                  <Link
                    href={meta.nextPlan.href}
                    className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
                  >
                    <ArrowUpRight size={14} /> {meta.nextPlan.label}
                  </Link>
                )}
              </div>
            </div>

            {/* Billing details */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex items-center gap-2 mb-5">
                <CreditCard size={16} className="text-violet-400" />
                <h2 className="text-base font-semibold text-white">Billing</h2>
              </div>

              {plan === 'free' ? (
                <>
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 mb-5">
                    <Sparkles size={16} className="text-zinc-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-zinc-200">No payment required</div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        You're on the Free plan. No credit card needed.
                        Upgrade any time to unlock more features.
                      </div>
                    </div>
                  </div>
                  <StripeComingSoon />
                </>
              ) : (
                <div className="space-y-4">
                  {/* Next payment row */}
                  <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Calendar size={14} /> Next payment
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-white">{nextDate}</div>
                      {days !== null && (
                        <div className={`text-xs mt-0.5 ${days <= 7 ? 'text-amber-400' : 'text-zinc-500'}`}>
                          {days === 0 ? 'Today' : `in ${days} day${days === 1 ? '' : 's'}`}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <CreditCard size={14} /> Amount
                    </div>
                    <div className="text-sm font-semibold text-white">${meta.price}.00 USD</div>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Clock size={14} /> Billing cycle
                    </div>
                    <div className="text-sm font-semibold text-white">Monthly</div>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <ShieldCheck size={14} /> Status
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" /> Active
                    </span>
                  </div>

                  {/* Stripe placeholder */}
                  <StripeComingSoon />

                  <p className="text-xs text-zinc-500 pt-1">
                    Questions? Contact{' '}
                    <a href="mailto:billing@codecraftr.dev" className="text-violet-400 hover:underline">
                      billing@codecraftr.dev
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── Right column ── */}
          <div className="space-y-6">

            {/* Account info */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex items-center gap-2 mb-5">
                <User size={16} className="text-violet-400" />
                <h2 className="text-base font-semibold text-white">Account</h2>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Name</div>
                  <div className="text-sm text-zinc-200 font-medium">{user.name ?? '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Email</div>
                  <div className="text-sm text-zinc-200 font-medium truncate">{user.email}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Member since</div>
                  <div className="text-sm text-zinc-200 font-medium">
                    {user.createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>

            {/* Usage */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex items-center gap-2 mb-5">
                <Globe size={16} className="text-violet-400" />
                <h2 className="text-base font-semibold text-white">Usage</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-xs text-zinc-400">Design files</span>
                    <span className="text-xs text-zinc-300 font-medium">
                      {fileCount}{plan === 'free' ? ' / 5' : ' / ∞'}
                    </span>
                  </div>
                  {plan === 'free' && (
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-500 transition-all"
                        style={{ width: `${Math.min((fileCount / 5) * 100, 100)}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5"><GitBranch size={12} /> GitHub push</span>
                  <span className={plan === 'free' ? 'text-zinc-600' : 'text-green-400'}>
                    {plan === 'free' ? 'Not included' : 'Included'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5"><Globe size={12} /> Vue + Svelte</span>
                  <span className={plan === 'free' ? 'text-zinc-600' : 'text-green-400'}>
                    {plan === 'free' ? 'Not included' : 'Included'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick links */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h2 className="text-sm font-semibold text-zinc-300 mb-4">Quick links</h2>
              <div className="space-y-2">
                <Link href="/dashboard" className="flex items-center justify-between text-sm text-zinc-400 hover:text-zinc-200 transition-colors py-1">
                  Dashboard <ArrowUpRight size={13} />
                </Link>
                <Link href="/pricing" className="flex items-center justify-between text-sm text-zinc-400 hover:text-zinc-200 transition-colors py-1">
                  Compare plans <ArrowUpRight size={13} />
                </Link>
                <Link href="/docs" className="flex items-center justify-between text-sm text-zinc-400 hover:text-zinc-200 transition-colors py-1">
                  Documentation <ArrowUpRight size={13} />
                </Link>
                <a href="mailto:support@codecraftr.dev" className="flex items-center justify-between text-sm text-zinc-400 hover:text-zinc-200 transition-colors py-1">
                  Contact support <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
