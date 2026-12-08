import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable Button component following MazeQuest DESIGN.md
 * Variants: 'primary' (emerald), 'secondary' (outline/white), 'purple' (AI/private), 'danger' (red), 'ghost'
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  icon,
  iconPosition = 'right',
  className = '',
  type = 'button',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-xl font-label-lg text-label-lg transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary:
      'bg-primary hover:bg-primary-hover text-white font-bold neon-glow-green',
    purple:
      'bg-secondary hover:bg-on-secondary-fixed-variant text-white font-bold neon-glow-purple',
    secondary:
      'border border-slate-300 bg-white text-[#0F172A] hover:border-primary hover:text-primary shadow-sm',
    danger:
      'bg-error hover:bg-on-error-container text-white font-bold shadow-sm',
    ghost:
      'bg-transparent text-[#475569] hover:text-[#0F172A] hover:bg-slate-100',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-label-md',
    md: 'px-5 py-2.5',
    lg: 'px-space-xl py-3.5',
  };

  const classes = `${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[size] || sizeStyles.md} ${className}`;

  const content = (
    <>
      {icon && iconPosition === 'left' && (
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      )}
      <span>{children}</span>
      {icon && iconPosition === 'right' && (
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      )}
    </>
  );

  // Render a React Router <Link> when `to` prop is provided
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  );
}
