'use client';

import { useState }    from 'react';
import Link            from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { clsx }        from 'clsx';
import {
  Code2, LayoutDashboard, BookOpen, DollarSign,
  Menu, X, LogOut, User, Upload, ChevronDown, Settings,
} from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();
  const [open, setOpen]       = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link
          href={session ? '/dashboard' : '/'}
          className="flex items-center gap-2 text-white font-bold text-lg hover:text-violet-300 transition-colors"
          onClick={() => setOpen(false)}
        >
          <Code2 size={22} className="text-violet-400" />
          <span>CodeCraftr</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/docs"
            className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <BookOpen size={15} /> Docs
          </Link>

          {/* Pricing: only when logged OUT */}
          {!session && (
            <Link
              href="/pricing"
              className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <DollarSign size={15} /> Pricing
            </Link>
          )}

          {session && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <LayoutDashboard size={15} /> Dashboard
            </Link>
          )}
        </div>

        {/* Desktop auth */}
        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <div className="relative">
              <button
                onClick={() => setUserMenu(!userMenu)}
                className="flex items-center gap-2 text-sm text-zinc-300 hover:text-white transition-colors"
                aria-expanded={userMenu}
                aria-haspopup="true"
              >
                {session.user?.image
                  ? <img src={session.user.image} alt="" className="w-7 h-7 rounded-full" />
                  : <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold text-white">
                      {session.user?.name?.[0]?.toUpperCase() ?? 'U'}
                    </div>}
                <span className="max-w-[120px] truncate">{session.user?.name ?? session.user?.email}</span>
                <ChevronDown size={14} className={clsx('transition-transform', userMenu && 'rotate-180')} />
              </button>

              {userMenu && (
                <div className="absolute right-0 top-10 w-52 glass rounded-xl p-1 shadow-xl border border-zinc-700 animate-fade-in">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                    onClick={() => setUserMenu(false)}
                  >
                    <LayoutDashboard size={14} /> Dashboard
                  </Link>
                  <Link
                    href="/#upload"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                    onClick={() => setUserMenu(false)}
                  >
                    <Upload size={14} /> New upload
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                    onClick={() => setUserMenu(false)}
                  >
                    <Settings size={14} /> Settings & billing
                  </Link>
                  <hr className="border-zinc-700 my-1" />
                  <button
                    onClick={() => { signOut({ callbackUrl: '/' }); setUserMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login"  className="text-sm text-zinc-400 hover:text-zinc-100 transition-colors">Log in</Link>
              <Link href="/signup" className="text-sm px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium transition-colors">
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-zinc-400 hover:text-white transition-colors"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-zinc-950/95 border-t border-zinc-800 px-4 py-4 space-y-1 animate-fade-in">
          <Link href="/docs" onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
            <BookOpen size={16} /> Docs
          </Link>
          {!session && (
            <Link href="/pricing" onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
              <DollarSign size={16} /> Pricing
            </Link>
          )}
          {session && (
            <>
              <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <Link href="/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
                <Settings size={16} /> Settings & billing
              </Link>
            </>
          )}
          <div className="pt-3 border-t border-zinc-800 mt-2">
            {session ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 mb-2">
                  <User size={14} className="text-zinc-500" />
                  <span className="text-sm text-zinc-400 truncate">{session.user?.email}</span>
                </div>
                <button
                  onClick={() => { signOut({ callbackUrl: '/' }); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-900/20 transition-colors text-sm"
                >
                  <LogOut size={16} /> Sign out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/login"  onClick={() => setOpen(false)} className="text-center py-2.5 rounded-lg border border-zinc-700 text-zinc-300 text-sm hover:bg-zinc-800 transition-colors">Log in</Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="text-center py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors">Get started free</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
