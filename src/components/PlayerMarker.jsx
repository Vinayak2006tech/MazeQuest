import React from 'react';

/**
 * Reusable PlayerMarker component
 * Renders a glowing tactical node on the maze grid, minimap, or isometric preview.
 * - type="player": Emerald green (#006c49 / #10b981) with pulse animation
 * - type="bot": Electric purple (#712ae2) AI opponent marker
 * - type="rival": Info blue (#0284C7) rival human player marker
 */
export default function PlayerMarker({
  type = 'player',
  size = 'md',
  pulse = true,
  label,
}) {
  const colorClasses = {
    player: 'bg-primary neon-glow-green ring-2 ring-emerald-200',
    bot: 'bg-secondary neon-glow-purple ring-2 ring-purple-200',
    rival: 'bg-info ring-2 ring-sky-200',
  }[type] || 'bg-primary neon-glow-green';

  const sizeClasses = {
    sm: 'w-2.5 h-2.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size] || 'w-4 h-4';

  return (
    <div className="relative inline-flex items-center justify-center" title={label}>
      <span
        className={`block rounded-full ${sizeClasses} ${colorClasses} ${
          pulse ? 'animate-pulse-dot' : ''
        }`}
      />
      {label && (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}
