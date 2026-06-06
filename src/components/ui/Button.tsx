import { clsx }              from 'clsx';
import { Loader2 }            from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?:    'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

const VARIANTS = {
  primary:   'bg-violet-600 hover:bg-violet-500 text-white',
  secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
  ghost:     'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100',
  danger:    'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30',
};

const SIZES = {
  sm:  'text-xs px-3 py-1.5 rounded-md',
  md:  'text-sm px-4 py-2 rounded-lg',
  lg:  'text-base px-6 py-3 rounded-lg',
};

export default function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}
