import React from 'react';

export default function CompatibilityGauge({ score = 0, size = 'md', showLabel = true, subtitle = '' }) {
  const radius = size === 'lg' ? 44 : (size === 'sm' ? 24 : 34);
  const strokeWidth = size === 'lg' ? 8 : (size === 'sm' ? 5 : 6);
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let colorClass = 'text-emerald-600 stroke-emerald-500';
  let bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (score < 60) {
    colorClass = 'text-amber-500 stroke-amber-500';
    bgClass = 'bg-amber-50 text-amber-800 border-amber-200';
  } else if (score < 80) {
    colorClass = 'text-indigo-600 stroke-indigo-500';
    bgClass = 'bg-indigo-50 text-indigo-800 border-indigo-200';
  }

  const dimensions = size === 'lg' ? 'w-28 h-28' : (size === 'sm' ? 'w-16 h-16' : 'w-22 h-22');

  return (
    <div className="flex flex-col items-center">
      <div className={`relative flex items-center justify-center ${dimensions}`}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-slate-100"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            className={`transition-all duration-1000 ease-out ${colorClass}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold tracking-tight ${size === 'lg' ? 'text-2xl' : (size === 'sm' ? 'text-xs' : 'text-base')} text-slate-900`}>
            {Math.round(score)}%
          </span>
          {size === 'lg' && (
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Match</span>
          )}
        </div>
      </div>
      {showLabel && (
        <span className={`mt-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border ${bgClass}`}>
          {score >= 80 ? 'High Compatibility' : (score >= 60 ? 'Moderate Match' : 'Potential Match')}
        </span>
      )}
      {subtitle && <span className="text-xs text-slate-500 mt-1">{subtitle}</span>}
    </div>
  );
}
