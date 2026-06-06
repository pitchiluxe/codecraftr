import { ShieldCheck, AlertTriangle, Info } from 'lucide-react';
import { clsx } from 'clsx';
import type { AccessibilityViolation } from '@/types';

interface Props { violations: AccessibilityViolation[] }

const IMPACT_CONFIG = {
  critical: { color: 'text-red-400 bg-red-900/30 border-red-800',  label: 'Critical' },
  serious:  { color: 'text-orange-400 bg-orange-900/30 border-orange-800', label: 'Serious'  },
  moderate: { color: 'text-yellow-400 bg-yellow-900/30 border-yellow-800', label: 'Moderate' },
  minor:    { color: 'text-blue-400 bg-blue-900/30 border-blue-800',   label: 'Minor'    },
};

export default function AccessibilityPanel({ violations }: Props) {
  if (!violations.length) {
    return (
      <div className="text-center py-12">
        <ShieldCheck size={40} className="mx-auto text-green-400 mb-3" />
        <p className="text-green-300 font-medium">No accessibility issues found!</p>
        <p className="text-zinc-500 text-sm mt-1">The generated component passes WCAG 2.1 checks.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle size={16} className="text-yellow-400" />
        <span className="text-sm text-zinc-300 font-medium">
          {violations.length} issue{violations.length !== 1 ? 's' : ''} found
        </span>
      </div>

      {violations.map((v, i) => {
        const cfg = IMPACT_CONFIG[v.impact] ?? IMPACT_CONFIG.minor;
        return (
          <div key={i} className={clsx('border rounded-lg p-4', cfg.color)}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <code className="text-xs font-mono">{v.id}</code>
              <span className={clsx('text-xs px-2 py-0.5 rounded-full border', cfg.color)}>{cfg.label}</span>
            </div>
            <p className="text-sm mb-2">{v.description}</p>
            {v.suggestion && (
              <div className="flex items-start gap-2 text-xs opacity-80">
                <Info size={12} className="flex-shrink-0 mt-0.5" />
                <span>{v.suggestion}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
