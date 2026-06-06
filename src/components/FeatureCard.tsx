import type { LucideIcon } from 'lucide-react';

interface Props {
  icon:  LucideIcon;
  title: string;
  desc:  string;
}

export default function FeatureCard({ icon: Icon, title, desc }: Props) {
  return (
    <div className="glass p-6 rounded-xl hover:bg-white/10 transition-colors group">
      <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center mb-4 group-hover:bg-violet-500/30 transition-colors">
        <Icon size={20} className="text-violet-400" />
      </div>
      <h3 className="font-semibold text-zinc-100 mb-2">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
    </div>
  );
}
