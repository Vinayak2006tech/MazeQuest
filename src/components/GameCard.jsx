import React from 'react';
import Button from './Button';

/**
 * Reusable GameCard component for Dashboard mode selection (Quick Play, Create Room, etc.)
 * Preserves Stitch's emerald/purple glow cards and status chips.
 */
export default function GameCard({
  title,
  description,
  icon,
  badgeText,
  accent = 'primary', // 'primary' | 'secondary'
  actionLabel,
  actionIcon,
  to,
  onAction,
}) {
  const isSecondary = accent === 'secondary';

  const glowClass = isSecondary ? 'glow-purple' : 'glow-green';
  const iconBoxClass = isSecondary
    ? 'bg-purple-50 border-purple-200 text-secondary'
    : 'bg-emerald-50 border-emerald-200 text-primary';
  const badgeClass = isSecondary
    ? 'bg-purple-50 text-secondary'
    : 'bg-emerald-50 text-primary';

  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-all duration-200 ${glowClass}`}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div
            className={`w-12 h-12 rounded-xl border flex items-center justify-center ${iconBoxClass}`}
          >
            <span className="material-symbols-outlined text-[28px]">{icon}</span>
          </div>
          {badgeText && (
            <span className={`px-2.5 py-1 rounded-lg font-label-sm text-label-sm ${badgeClass}`}>
              {badgeText}
            </span>
          )}
        </div>
        <h2 className="font-headline-md text-headline-md text-[#0F172A]">{title}</h2>
        <p className="font-body-md text-body-md text-[#475569] mt-2">{description}</p>
      </div>

      <Button
        variant={isSecondary ? 'purple' : 'primary'}
        to={to}
        onClick={onAction}
        icon={actionIcon}
        className="mt-6 w-full py-3"
      >
        {actionLabel}
      </Button>
    </div>
  );
}
