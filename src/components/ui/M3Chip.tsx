import React from 'react';
import { Check } from 'lucide-react';

interface M3ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: React.ReactNode;
  variant?: 'filter' | 'assist' | 'suggestion';
}

export const M3Chip: React.FC<M3ChipProps> = ({
  selected = false,
  icon,
  variant = 'filter',
  children,
  className = '',
  style,
  ...rest
}) => {
  const chipStyle: React.CSSProperties = selected
    ? {
        backgroundColor: 'var(--md-sys-color-secondary-container)',
        color: 'var(--md-sys-color-on-secondary-container)',
        borderColor: 'transparent',
      }
    : {
        backgroundColor: 'transparent',
        color: 'var(--md-sys-color-on-surface-variant)',
        borderColor: 'var(--md-sys-color-outline-variant)',
      };

  return (
    <button
      type="button"
      style={{ ...chipStyle, ...style }}
      className={`m3-state-layer inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${className}`}
      {...rest}
    >
      {variant === 'filter' && selected ? (
        <Check className="w-3.5 h-3.5 shrink-0" />
      ) : (
        icon && <span className="shrink-0 flex items-center">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
};

