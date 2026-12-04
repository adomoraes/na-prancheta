import React from 'react';
import { Users, Shield, DollarSign, Trophy, Package, Lock, UserPlus } from 'lucide-react';

export type AppTab = 'jogo' | 'tatica' | 'financeiro' | 'scout' | 'almoxarifado';

interface NavigationRailProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  canAccessTab: (tab: AppTab) => boolean;
  onOpenOnboarding: () => void;
  confirmadosCount?: number;
  caixaPendente?: boolean;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activeTab,
  onSelectTab,
  canAccessTab,
  onOpenOnboarding,
  confirmadosCount,
  caixaPendente,
}) => {
  const items: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    dot?: boolean;
  }[] = [
    {
      id: 'jogo',
      label: 'Jogo',
      icon: Users,
      badge: confirmadosCount !== undefined ? String(confirmadosCount) : undefined,
    },
    { id: 'tatica', label: 'Prancheta', icon: Shield },
    { id: 'financeiro', label: 'Vaquinha', icon: DollarSign, dot: caixaPendente },
    { id: 'scout', label: 'Scout', icon: Trophy },
    { id: 'almoxarifado', label: 'Malas', icon: Package },
  ];

  return (
    <aside
      aria-label="Navegação Principal Desktop"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-low)',
        borderColor: 'var(--md-sys-color-outline-variant)',
      }}
      className="hidden md:flex flex-col items-center w-[88px] shrink-0 border-r py-4 gap-5 sticky top-16 h-[calc(100vh-4rem)] z-20 select-none"
    >
      {/* M3 FAB (56x56dp, 16px corner radius) */}
      <button
        type="button"
        onClick={onOpenOnboarding}
        title="Novo Atleta (Self-Onboarding)"
        style={{
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
          boxShadow: 'var(--md-sys-elevation-2)',
        }}
        className="m3-state-layer w-14 h-14 rounded-2xl flex items-center justify-center transition-shadow hover:shadow-lg cursor-pointer"
      >
        <UserPlus className="w-6 h-6" />
      </button>

      {/* Rail Destinations */}
      <nav className="flex flex-col items-center gap-3 w-full px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const locked = !canAccessTab(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex flex-col items-center gap-1 w-full py-1 cursor-pointer focus:outline-none"
            >
              {/* M3 Active Indicator Pill (56x32dp) */}
              <div
                style={{
                  backgroundColor: isActive
                    ? 'var(--md-sys-color-secondary-container)'
                    : 'transparent',
                  color: isActive
                    ? 'var(--md-sys-color-on-secondary-container)'
                    : 'var(--md-sys-color-on-surface-variant)',
                }}
                className="m3-state-layer relative w-14 h-8 rounded-full flex items-center justify-center transition-colors duration-150"
              >
                <Icon className="w-5 h-5" />

                {item.badge && (
                  <span
                    style={{
                      backgroundColor: 'var(--md-sys-color-primary)',
                      color: 'var(--md-sys-color-on-primary)',
                    }}
                    className="absolute -top-1 -right-1 px-1.5 min-w-4 h-4 text-[10px] font-bold rounded-full flex items-center justify-center"
                  >
                    {item.badge}
                  </span>
                )}

                {item.dot && (
                  <span
                    style={{
                      backgroundColor: 'var(--md-sys-color-tertiary)',
                      boxShadow: '0 0 0 2px var(--md-sys-color-surface-container-low)',
                    }}
                    className="absolute top-1 right-2 w-2 h-2 rounded-full"
                  />
                )}

                {locked && (
                  <Lock
                    style={{ color: 'var(--md-sys-color-outline)' }}
                    className="w-3 h-3 absolute bottom-0.5 right-1.5"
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
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

