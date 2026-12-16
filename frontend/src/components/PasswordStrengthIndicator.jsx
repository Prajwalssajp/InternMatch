import React from 'react';
import { Check, X, ShieldCheck, ShieldAlert } from 'lucide-react';

const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/'`~;]/;

export function evaluatePasswordStrength(password = '') {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: SPECIAL_CHAR_REGEX.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let label = 'Weak';
  let tier = 'weak';
  if (password.length === 0) {
    label = '';
    tier = 'empty';
  } else if (passedCount === 5) {
    label = 'Strong Password';
    tier = 'strong';
  } else if (passedCount >= 3 && checks.minLength && checks.hasSpecial) {
    label = 'Medium Password';
    tier = 'medium';
  } else {
    label = 'Weak Password';
    tier = 'weak';
  }

  return {
    checks,
    passedCount,
    label,
    tier,
    isStrong: passedCount === 5,
    isAcceptable: checks.minLength && checks.hasSpecial && passedCount >= 4,
  };
}

export default function PasswordStrengthIndicator({ password = '', darkSurface = false }) {
  if (!password) return null;

  const { checks, label, tier } = evaluatePasswordStrength(password);

  const barWidth =
    tier === 'strong' ? 'w-full' : tier === 'medium' ? 'w-2/3' : 'w-1/3';
  const barColor =
    tier === 'strong'
      ? 'bg-emerald-500'
      : tier === 'medium'
        ? 'bg-amber-500'
        : 'bg-rose-500';
  const badgeColor =
    tier === 'strong'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tier === 'medium'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-rose-600 dark:text-rose-400';

  const criteria = [
    { key: 'minLength', label: '8+ characters', met: checks.minLength },
    { key: 'hasUpper', label: 'Uppercase (A-Z)', met: checks.hasUpper },
    { key: 'hasLower', label: 'Lowercase (a-z)', met: checks.hasLower },
    { key: 'hasNumber', label: 'Number (0-9)', met: checks.hasNumber },
    { key: 'hasSpecial', label: 'Special char (!@#$%^&*)', met: checks.hasSpecial },
  ];

  return (
    <div className={`mt-2 p-2.5 rounded-xl border text-[11px] space-y-2 ${
      darkSurface
        ? 'bg-slate-800/80 border-slate-700'
        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
    }`}>
      <div className="flex items-center justify-between">
        <span className="text-slate-500 dark:text-slate-400 font-semibold">Password Strength</span>
        <span className={`font-bold flex items-center space-x-1 ${badgeColor}`}>
          {tier === 'strong' ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
          <span>{label}</span>
        </span>
      </div>

      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full ${barWidth} ${barColor} transition-all duration-300 rounded-full`} />
      </div>

      <div className="grid grid-cols-2 gap-1 pt-0.5">
        {criteria.map((item) => (
          <div
            key={item.key}
            className={`flex items-center space-x-1 text-[10px] font-medium ${
              item.met
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {item.met ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0 text-rose-500" />}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
