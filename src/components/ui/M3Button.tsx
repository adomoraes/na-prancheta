import React from 'react';

export type M3ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text' | 'elevated';

interface M3ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: M3ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const M3Button: React.FC<M3ButtonProps> = ({
  variant = 'filled',
  size = 'md',
  icon,
  children,
  className = '',
  disabled,
  ...rest
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-4 text-xs gap-1.5'
      : size === 'lg'
      ? 'h-12 px-7 text-sm gap-2.5'
      : 'h-10 px-6 text-sm gap-2';

  const variantStyle: React.CSSProperties = (() => {
    if (disabled) {
      return {
        backgroundColor:
          variant === 'outlined' || variant === 'text'
            ? 'transparent'
            : 'color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent)',
        color: 'color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)',
        borderColor:
          variant === 'outlined'
            ? 'color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent)'
            : undefined,
      };
    }
    switch (variant) {
      case 'filled':
        return {
          backgroundColor: 'var(--md-sys-color-primary)',
          color: 'var(--md-sys-color-on-primary)',
        };
      case 'tonal':
        return {
          backgroundColor: 'var(--md-sys-color-secondary-container)',
          color: 'var(--md-sys-color-on-secondary-container)',
        };
      case 'elevated':
        return {
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          color: 'var(--md-sys-color-primary)',
          boxShadow: 'var(--md-sys-elevation-1)',
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          color: 'var(--md-sys-color-primary)',
          borderColor: 'var(--md-sys-color-outline)',
        };
      case 'text':
        return {
          backgroundColor: 'transparent',
          color: 'var(--md-sys-color-primary)',
        };
    }
  })();

  return (
    <button
      disabled={disabled}
      style={variantStyle}
      className={`m3-state-layer inline-flex items-center justify-center rounded-full font-medium tracking-[0.01em] transition-all duration-150 ${
        variant === 'outlined' ? 'border' : ''
      } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${sizeClasses} ${className}`}
      {...rest}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};

