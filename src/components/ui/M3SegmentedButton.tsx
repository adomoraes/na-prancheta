import React from 'react';
import { Check } from 'lucide-react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface M3SegmentedButtonProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function M3SegmentedButton<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: M3SegmentedButtonProps<T>) {
  return (
    <div
      role="group"
      className={`inline-flex rounded-full overflow-hidden border ${className}`}
      style={{ borderColor: 'var(--md-sys-color-outline)' }}
    >
      {options.map((opt, idx) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            style={{
              backgroundColor: isActive
                ? 'var(--md-sys-color-secondary-container)'
                : 'transparent',
              color: isActive
                ? 'var(--md-sys-color-on-secondary-container)'
                : 'var(--md-sys-color-on-surface)',
              borderColor: 'var(--md-sys-color-outline)',
            }}
            className={`m3-state-layer flex-1 min-h-[40px] px-3.5 py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              idx > 0 ? 'border-l' : ''
            }`}
          >
            {isActive ? (
              <Check className="w-3.5 h-3.5 shrink-0" />
            ) : (
              opt.icon && <span className="shrink-0">{opt.icon}</span>
            )}
            <span className="truncate">{opt.label}</span>
            {opt.badge !== undefined && (
              <span className="text-[11px] opacity-80 font-semibold">({opt.badge})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

