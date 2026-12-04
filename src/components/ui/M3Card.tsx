import React from 'react';

export type M3CardVariant = 'elevated' | 'filled' | 'outlined';

interface M3CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: M3CardVariant;
  interactive?: boolean;
}

export const M3Card: React.FC<M3CardProps> = ({
  variant = 'filled',
  interactive = false,
  children,
  className = '',
  style,
  ...rest
}) => {
  const baseStyle: React.CSSProperties = (() => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          color: 'var(--md-sys-color-on-surface)',
          boxShadow: 'var(--md-sys-elevation-1)',
        };
      case 'outlined':
        return {
          backgroundColor: 'var(--md-sys-color-surface)',
          color: 'var(--md-sys-color-on-surface)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        };
      case 'filled':
      default:
        return {
          backgroundColor: 'var(--md-sys-color-surface-container)',
          color: 'var(--md-sys-color-on-surface)',
        };
    }
  })();

  return (
    <div
      style={{ ...baseStyle, ...style }}
      className={`rounded-2xl transition-colors duration-150 ${
        variant === 'outlined' ? 'border' : ''
      } ${interactive ? 'm3-state-layer cursor-pointer' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

