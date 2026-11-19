import React from 'react';
import { Check, AlertCircle } from 'lucide-react';

export default function SkillBadge({ skill, status = 'neutral', size = 'md' }) {
  let style = 'bg-slate-100 text-slate-700 border-slate-200';
  let icon = null;

  if (status === 'matched') {
    style = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-medium';
    icon = <Check className="w-3 h-3 mr-1 text-emerald-600 inline" />;
  } else if (status === 'missing') {
    style = 'bg-rose-50 text-rose-700 border-rose-200';
    icon = <AlertCircle className="w-3 h-3 mr-1 text-rose-500 inline" />;
  } else if (status === 'highlight') {
    style = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-medium';
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center rounded-lg border transition-all ${padding} ${style}`}>
      {icon}
      {skill}
    </span>
  );
}
