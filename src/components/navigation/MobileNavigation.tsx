import React from 'react';
import {
  Shirt,
  Users,
  ClipboardList,
  DollarSign,
  MoreHorizontal,
} from 'lucide-react';
import { MobileTab } from '../../types';

interface MobileNavigationProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  confirmadosCount?: number;
  totalConvocados?: number;
  caixaPendente?: boolean;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  activeTab,
  onTabChange,
  confirmadosCount,
  caixaPendente,
}) => {
  const tabs = [
    {
      id: 'vestiario' as MobileTab,
      label: 'Vestiário',
      icon: Shirt,
    },
    {
      id: 'presenca' as MobileTab,
      label: 'Presença',
      icon: Users,
      badge: confirmadosCount !== undefined ? `${confirmadosCount}` : undefined,
    },
    {
      id: 'tatica' as MobileTab,
      label: 'Tática',
      icon: ClipboardList,
    },
    {
      id: 'caixa' as MobileTab,
      label: 'Caixa',
      icon: DollarSign,
      dotBadge: caixaPendente,
    },
    {
      id: 'mais' as MobileTab,
      label: 'Mais',
      icon: MoreHorizontal,
    },
  ];

  return (
    <nav
      aria-label="Navegação Principal Mobile"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container)',
        borderColor: 'var(--md-sys-color-outline-variant)',
      }}
      className="mobile-bottom-nav fixed bottom-0 inset-x-0 z-40 border-t pb-safe md:hidden select-none"
    >
      <div className="grid grid-cols-5 h-[76px] max-w-md mx-auto items-center px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="touch-target flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer focus:outline-none"
            >
              {/* M3 Navigation Bar Active Indicator Pill (64x32dp) */}
              <div
                style={{
                  backgroundColor: isActive
                    ? 'var(--md-sys-color-secondary-container)'
                    : 'transparent',
                  color: isActive
                    ? 'var(--md-sys-color-on-secondary-container)'
                    : 'var(--md-sys-color-on-surface-variant)',
                }}
                className="m3-state-layer relative w-16 h-8 rounded-full flex items-center justify-center transition-colors duration-150"
              >
                <Icon className="w-5 h-5" />

                {tab.badge && (
                  <span
                    style={{
                      backgroundColor: 'var(--md-sys-color-primary)',
                      color: 'var(--md-sys-color-on-primary)',
                    }}
                    className="absolute -top-0.5 right-1 px-1.5 min-w-4 h-4 text-[10px] font-bold rounded-full flex items-center justify-center"
                  >
                    {tab.badge}
                  </span>
                )}

                {tab.dotBadge && (
                  <span
                    style={{
                      backgroundColor: 'var(--md-sys-color-tertiary)',
                      boxShadow: '0 0 0 2px var(--md-sys-color-surface-container)',
                    }}
                    className="absolute top-1 right-3 w-2 h-2 rounded-full"
                  />
                )}
              </div>

              <span
                style={{
                  color: isActive
                    ? 'var(--md-sys-color-on-surface)'
                    : 'var(--md-sys-color-on-surface-variant)',
                }}
                className={`text-[12px] leading-4 tracking-[0.01em] ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNavigation;
