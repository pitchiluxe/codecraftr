import type { Metadata } from 'next';
import Link              from 'next/link';
import Navbar            from '@/components/Navbar';
import { CheckCircle2, X, Zap, Users, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title:       'Pricing – CodeCraftr',
  description: 'Simple, transparent pricing for designers and developers. Start free, upgrade when you need more.',
};

const plans = [
  {
    name:      'Free',
    price:     '$0',
    period:    'forever',
    icon:      Sparkles,
    color:     'border-zinc-700',
    badge:     null,
    desc:      'For individuals exploring design-to-code.',
    cta:       'Start for free',
    ctaHref:   '/signup',
    ctaStyle:  'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    features: [
      { text: '5 design files / month',        ok: true  },
      { text: 'React export',                  ok: true  },
      { text: 'Vue & Svelte export',           ok: false },
      { text: 'Accessibility audit',           ok: true  },
      { text: 'GitHub push',                   ok: false },
      { text: 'Version diff viewer',           ok: false },
      { text: 'File history (last 5)',         ok: true  },
      { text: 'Priority AI processing',        ok: false },
      { text: 'Team workspace',                ok: false },
    ],
  },
  {
    name:      'Pro',
    price:     '$12',
    period:    '/ month',
    icon:      Zap,
    color:     'border-violet-500 ring-1 ring-violet-500/30',
    badge:     'Most popular',
    desc:      'For freelancers and solo developers shipping production UIs.',
    cta:       'Start Pro trial',
    ctaHref:   '/signup?plan=pro',
    ctaStyle:  'bg-violet-600 hover:bg-violet-500 text-white',
    features: [
      { text: 'Unlimited design files',        ok: true  },
      { text: 'React export',                  ok: true  },
      { text: 'Vue & Svelte export',           ok: true  },
      { text: 'Accessibility audit',           ok: true  },
      { text: 'GitHub push + auto-PR',         ok: true  },
      { text: 'Version diff viewer',           ok: true  },
      { text: 'Full file history',             ok: true  },
      { text: 'Priority AI processing',        ok: true  },
      { text: 'Team workspace',                ok: false },
    ],
  },
  {
    name:      'Team',
    price:     '$49',
    period:    '/ month',
    icon:      Users,
    color:     'border-zinc-700',
    badge:     null,
    desc:      'For design systems teams shipping across multiple repos.',
    cta:       'Contact us',
    ctaHref:   'mailto:hello@codecraftr.dev',
    ctaStyle:  'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    features: [
      { text: 'Everything in Pro',             ok: true  },
      { text: 'Up to 10 team members',         ok: true  },
      { text: 'Shared file workspace',         ok: true  },
      { text: 'SSO / GitHub Org login',        ok: true  },
      { text: 'Custom AI model (bring your own key)', ok: true },
      { text: 'Webhook / Figma live sync',     ok: true  },
      { text: 'Dedicated support',             ok: true  },
      { text: 'SLA 99.9% uptime',              ok: true  },
      { text: 'Custom export templates',       ok: true  },
    ],
  },
];

const faqs = [
  { q: 'Can I switch plans at any time?',     a: 'Yes. Upgrades are immediate. Downgrades take effect at the end of the billing cycle.' },
  { q: 'Is the free plan really free?',       a: 'Yes, forever. No credit card required. You get 5 design files per month on the Free plan.' },
  { q: 'What payment methods do you accept?', a: 'Visa, Mastercard, Amex, and PayPal via Stripe.' },
  { q: 'Do you offer annual billing?',        a: 'Yes — pay yearly and get 2 months free (Pro: $120/year, Team: $490/year).' },
  { q: 'Can I cancel anytime?',               a: 'Absolutely. No contracts. Cancel from your account settings; billing stops immediately.' },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-12 px-4 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Simple, honest pricing
        </h1>
        <p className="text-zinc-400 text-lg mb-2">
          Start free. Upgrade when you need more. No hidden fees.
        </p>
        <p className="text-zinc-500 text-sm">All prices in USD. Cancel anytime.</p>
      </section>

      {/* Plans */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map(plan => (
            <div
              key={plan.name}
              className={`relative glass rounded-2xl p-7 flex flex-col border ${plan.color}`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-violet-600 text-white text-xs font-semibold">
                  {plan.badge}
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <plan.icon size={18} className="text-violet-400" />
                </div>
                <h2 className="text-lg font-bold text-white">{plan.name}</h2>
              </div>

              <div className="mb-2">
                <span className="text-4xl font-bold text-white">{plan.price}</span>
                <span className="text-zinc-400 text-sm ml-1">{plan.period}</span>
              </div>

              <p className="text-sm text-zinc-400 mb-6">{plan.desc}</p>

              <Link
                href={plan.ctaHref}
                className={`w-full text-center py-2.5 rounded-lg text-sm font-medium transition-colors mb-6 ${plan.ctaStyle}`}
              >
                {plan.cta}
              </Link>

              <ul className="space-y-2.5 flex-1">
                {plan.features.map(f => (
                  <li key={f.text} className="flex items-center gap-2.5 text-sm">
                    {f.ok
                      ? <CheckCircle2 size={15} className="text-green-400 flex-shrink-0" />
                      : <X           size={15} className="text-zinc-600 flex-shrink-0" />}
                    <span className={f.ok ? 'text-zinc-300' : 'text-zinc-600'}>{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison note */}
      <section className="max-w-3xl mx-auto px-4 pb-16 text-center">
        <p className="text-zinc-500 text-sm">
          Need a custom plan for large enterprises?{' '}
          <a href="mailto:hello@codecraftr.dev" className="text-violet-400 hover:underline">Contact us</a> and we'll tailor a solution.
        </p>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 pb-24">
        <h2 className="text-2xl font-bold text-white mb-8 text-center">Billing FAQ</h2>
        <div className="space-y-3">
          {faqs.map(f => (
            <div key={f.q} className="glass rounded-xl p-5">
              <h3 className="text-zinc-100 font-medium mb-1.5">{f.q}</h3>
              <p className="text-zinc-400 text-sm">{f.a}</p>
            </div>
          ))}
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
