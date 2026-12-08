import React from 'react';

/**
 * Reusable StatCard component for Dashboard, Profile, and Admin KPI grids.
 * Supports optional delta badge (e.g., "+12.4%", "Live") and tone coloring.
 */
export default function StatCard({
  label,
  value,
  icon,
  tone = 'neutral', // 'primary' | 'secondary' | 'error' | 'neutral'
  badge,
  layout = 'row', // 'row' (Dashboard) | 'stacked' (Profile / Admin)
}) {
  const valueColor = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    error: 'text-error',
    neutral: 'text-[#0F172A]',
  }[tone] || 'text-[#0F172A]';

  const iconWrapStyle = {
    primary: 'bg-emerald-50 text-primary',
    secondary: 'bg-purple-50 text-secondary',
    error: 'bg-red-50 text-error',
    neutral: 'bg-slate-100 text-[#475569]',
  }[tone] || 'bg-slate-100 text-[#475569]';

  const badgeStyle = {
    primary: 'bg-emerald-50 text-primary border border-emerald-200/60',
    secondary: 'bg-purple-50 text-secondary border border-purple-200/60',
    error: 'bg-red-50 text-error border border-red-200/60',
    neutral: 'bg-[#F1F5F9] text-[#475569]',
  }[tone] || 'bg-[#F1F5F9] text-[#475569]';

  if (layout === 'stacked') {
    return (
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 flex flex-col justify-between gap-2 hover:border-primary/40 transition-colors">
        <div className="flex items-center justify-between text-[#475569]">
          <span className="font-label-md text-label-md">{label}</span>
          <span className={`material-symbols-outlined text-[18px] ${valueColor}`}>
            {icon}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className={`font-headline-md text-headline-md ${valueColor}`}>{value}</span>
          {badge && (
            <span className={`px-2 py-0.5 rounded-lg font-label-sm text-label-sm ${badgeStyle}`}>
              {badge}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 flex items-center justify-between">
      <div>
        <p className="font-label-md text-label-md text-[#475569]">{label}</p>
        <p className={`font-headline-lg text-headline-lg mt-1 ${valueColor}`}>{value}</p>
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconWrapStyle}`}>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
    </div>
  );
}
