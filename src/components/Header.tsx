import React, { useState, useRef, useEffect } from 'react';
import { NivelAcesso, TenantBranding } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  Shield,
  Clock,
  Users,
  DollarSign,
  Package,
  UserPlus,
  Download,
  LogIn,
  LogOut,
  ChevronDown,
  Sparkles,
  KeyRound,
  Settings2,
  FileCode2,
  ExternalLink,
  Palette,
  CreditCard,
  Building2,
  AlertTriangle,
  Sun,
  Moon,
} from 'lucide-react';
import { api } from '../services/api';

interface HeaderProps {
  onOpenOnboarding: () => void;
  apiConnected?: boolean;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  currentView?: 'match' | 'admin';
  onToggleAdminView?: () => void;
  onGoToLanding?: () => void;
  tenant?: TenantBranding | null;
  onOpenBranding?: () => void;
  onOpenPlans?: () => void;
  onOpenClubOnboarding?: () => void;
}

const ROLE_CONFIG: Record<NivelAcesso, { label: string; icon: any }> = {
  atleta: { label: 'Atleta', icon: Users },
  tecnico: { label: 'Comissão Técnica', icon: Clock },
  financeiro: { label: 'Tesoureiro do Dia', icon: DollarSign },
  almoxarifado: { label: 'Almoxarifado', icon: Package },
  geral: { label: 'Diretoria / Geral', icon: Shield },
  root: { label: 'ROOT / Master', icon: Shield },
  gestor: { label: 'Gestor da Agremiação', icon: Shield },
};

export const Header: React.FC<HeaderProps> = ({
  onOpenOnboarding,
  apiConnected = true,
  canInstallPwa = false,
  onInstallPwa,
  currentView = 'match',
  onToggleAdminView,
  onGoToLanding,
  tenant,
  onOpenBranding,
  onOpenPlans,
  onOpenClubOnboarding,
}) => {
  const { user, isAuthenticated, activeRole, setActiveRole, logout, openLoginModal } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const roleMeta = ROLE_CONFIG[activeRole] || ROLE_CONFIG.atleta;
  const RoleIcon = roleMeta.icon;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container)',
        color: 'var(--md-sys-color-on-surface)',
        borderColor: 'var(--md-sys-color-outline-variant)',
      }}
      className="sticky top-0 z-30 border-b px-3 sm:px-6 h-16 flex items-center pt-safe"
    >
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand & Status */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl border flex items-center justify-center overflow-hidden shrink-0"
            style={{
              backgroundColor: tenant?.cor_primaria
                ? `${tenant.cor_primaria}22`
                : 'var(--md-sys-color-primary-container)',
              borderColor: tenant?.cor_secundaria || 'var(--md-sys-color-outline-variant)',
            }}
          >
            {tenant?.escudo_url ? (
              <img
                src={tenant.escudo_url}
                alt={tenant.nome}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <Shield
                className="w-5 h-5"
                style={{ color: tenant?.cor_primaria || 'var(--md-sys-color-on-primary-container)' }}
              />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-m3-display font-bold text-base sm:text-xl tracking-tight truncate">
                {tenant?.nome || 'Na Prancheta'}
              </h1>

              {tenant?.sigla && (
                <span
                  className="text-[11px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-md"
                  style={{
                    backgroundColor: 'var(--md-sys-color-secondary-container)',
                    color: 'var(--md-sys-color-on-secondary-container)',
                  }}
                >
                  {tenant.sigla}
                </span>
              )}

              {tenant?.status === 'trial' && onOpenPlans && (
                <button
                  type="button"
                  onClick={onOpenPlans}
                  style={{
                    backgroundColor: 'var(--md-sys-color-tertiary-container)',
                    color: 'var(--md-sys-color-on-tertiary-container)',
                  }}
                  className="m3-state-layer text-[11px] font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 cursor-pointer"
                  title="Clique para ver planos de assinatura"
                >
                  <Clock className="w-3 h-3" />
                  <span>Trial {tenant.dias_restantes_trial ?? 14}d</span>
                </button>
              )}

              {tenant?.is_suspenso && onOpenPlans && (
                <button
                  type="button"
                  onClick={onOpenPlans}
                  style={{
                    backgroundColor: 'var(--md-sys-color-error-container)',
                    color: 'var(--md-sys-color-on-error-container)',
                  }}
                  className="m3-state-layer text-[11px] font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 cursor-pointer"
                  title="Assinatura suspensa. Clique para regularizar"
                >
                  <AlertTriangle className="w-3 h-3" />
                  <span>Suspenso</span>
                </button>
              )}

              <span
                style={{
                  backgroundColor: apiConnected
                    ? 'var(--md-sys-color-primary-container)'
                    : 'var(--md-sys-color-tertiary-container)',
                  color: apiConnected
                    ? 'var(--md-sys-color-on-primary-container)'
                    : 'var(--md-sys-color-on-tertiary-container)',
                }}
                className="text-[11px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1.5 shrink-0"
                title={
                  apiConnected
                    ? 'Conectado à API Laravel 11'
                    : 'Modo de contingência LocalStorage'
                }
              >
                <span
                  style={{
                    backgroundColor: apiConnected
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-tertiary)',
                  }}
                  className="w-1.5 h-1.5 rounded-full"
                />
                <span className="hidden sm:inline">{apiConnected ? 'Online' : 'Offline'}</span>
              </span>
            </div>

            <p
              className="hidden sm:block text-xs truncate"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              {tenant?.modalidade || 'Gestão Esportiva & Vestiário Amador'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 justify-end">
          {/* M3 Theme Toggle (Icon Button) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
            title={theme === 'dark' ? 'Tema Claro (M3 Light)' : 'Tema Escuro (M3 Dark)'}
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            className="m3-state-layer w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {canInstallPwa && onInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              style={{
                backgroundColor: 'var(--md-sys-color-secondary-container)',
                color: 'var(--md-sys-color-on-secondary-container)',
              }}
              className="m3-state-layer inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer"
              title="Instalar Na Prancheta no seu dispositivo"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Instalar</span>
            </button>
          )}

          {user?.role === 'root' && onToggleAdminView && (
            <button
              type="button"
              onClick={onToggleAdminView}
              style={{
                backgroundColor:
                  currentView === 'admin'
                    ? 'var(--md-sys-color-secondary-container)'
                    : 'var(--md-sys-color-error-container)',
                color:
                  currentView === 'admin'
                    ? 'var(--md-sys-color-on-secondary-container)'
                    : 'var(--md-sys-color-on-error-container)',
              }}
              className="m3-state-layer inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium cursor-pointer"
              title={
                currentView === 'admin'
                  ? 'Voltar para a Ficha do Jogo'
                  : 'Abrir Painel Administrativo ROOT'
              }
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>{currentView === 'admin' ? 'Ver Jogo' : 'Painel Admin'}</span>
            </button>
          )}

          {onGoToLanding && (
            <button
              type="button"
              onClick={onGoToLanding}
              style={{
                borderColor: 'var(--md-sys-color-outline)',
                color: 'var(--md-sys-color-on-surface)',
              }}
              className="m3-state-layer inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-medium cursor-pointer"
              title="Voltar para a Landing Page Comercial & Tese para Investidores"
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--md-sys-color-tertiary)' }} />
              <span className="hidden md:inline">Vitrine</span>
            </button>
          )}

          {onOpenClubOnboarding && (
            <button
              type="button"
              onClick={onOpenClubOnboarding}
              style={{
                borderColor: 'var(--md-sys-color-outline-variant)',
                color: 'var(--md-sys-color-on-surface)',
              }}
              className="m3-state-layer hidden lg:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-xs font-medium cursor-pointer"
              title="Cadastrar nova agremiação no Na Prancheta"
            >
              <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--md-sys-color-primary)' }} />
              <span>Novo Clube</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenOnboarding}
            style={{
              backgroundColor: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
            }}
            className="m3-state-layer hidden sm:inline-flex md:hidden items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Novo Atleta</span>
          </button>

          {isAuthenticated && user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-high)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
                className="m3-state-layer flex items-center gap-2 p-1 pr-2.5 rounded-full border cursor-pointer"
              >
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div
                    style={{
                      backgroundColor: 'var(--md-sys-color-primary-container)',
                      color: 'var(--md-sys-color-on-primary-container)',
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs"
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold leading-tight">
                    {user.atleta?.apelido || user.name.split(' ')[0]}
                  </div>
                  <div
                    className="text-[10px] font-medium leading-tight flex items-center gap-1"
                    style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                  >
                    <RoleIcon className="w-2.5 h-2.5" />
                    <span>{roleMeta.label}</span>
                  </div>
                </div>

                <ChevronDown
                  className="w-3.5 h-3.5"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                />
              </button>

              {/* M3 Menu */}
              {isUserMenuOpen && (
                <div
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container)',
                    color: 'var(--md-sys-color-on-surface)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    boxShadow: 'var(--md-sys-elevation-2)',
                  }}
                  className="absolute right-0 mt-2 w-68 rounded-2xl border p-2 z-50"
                >
                  <div
                    className="p-2.5 border-b mb-1"
                    style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                  >
                    <p className="text-xs font-semibold">{user.name}</p>
                    <p
                      className="text-[11px] truncate"
                      style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                    >
                      {user.email || user.phone || 'Sem e-mail cadastrado'}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span
                        className="text-[10px] font-medium uppercase tracking-wider"
                        style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                      >
                        Papel:
                      </span>
                      <span
                        style={{
                          backgroundColor: 'var(--md-sys-color-secondary-container)',
                          color: 'var(--md-sys-color-on-secondary-container)',
                        }}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                      >
                        {roleMeta.label}
                      </span>
                    </div>
                  </div>

                  {user.role === 'geral' && (
                    <div
                      className="p-2 border-b mb-1 rounded-xl"
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-low)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                      }}
                    >
                      <div
                        className="flex items-center gap-1 text-[10px] uppercase font-bold mb-1.5"
                        style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                      >
                        <Sparkles className="w-3 h-3" style={{ color: 'var(--md-sys-color-primary)' }} />
                        <span>Simular Visão Operacional</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[11px]">
                        {(['atleta', 'tecnico', 'financeiro', 'almoxarifado', 'geral'] as NivelAcesso[]).map(
                          (r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => {
                                setActiveRole(r);
                                setIsUserMenuOpen(false);
                              }}
                              style={{
                                backgroundColor:
                                  activeRole === r
                                    ? 'var(--md-sys-color-secondary-container)'
                                    : 'transparent',
                                color:
                                  activeRole === r
                                    ? 'var(--md-sys-color-on-secondary-container)'
                                    : 'var(--md-sys-color-on-surface-variant)',
                              }}
                              className="m3-state-layer px-2 py-1 rounded-lg text-left font-medium cursor-pointer"
                            >
                              {ROLE_CONFIG[r].label}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {user.role === 'root' && onToggleAdminView && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onToggleAdminView();
                      }}
                      style={{ color: 'var(--md-sys-color-error)' }}
                      className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium cursor-pointer"
                    >
                      <Settings2 className="w-4 h-4" />
                      <span>{currentView === 'admin' ? 'Voltar ao Dia de Jogo' : 'Painel Admin ROOT'}</span>
                    </button>
                  )}

                  {onOpenBranding && (user.role === 'gestor' || user.role === 'geral' || user.role === 'root') && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenBranding();
                      }}
                      className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium cursor-pointer"
                    >
                      <Palette className="w-4 h-4" style={{ color: 'var(--md-sys-color-primary)' }} />
                      <span>Identidade Visual & Escudo</span>
                    </button>
                  )}

                  {onOpenPlans && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenPlans();
                      }}
                      className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" style={{ color: 'var(--md-sys-color-tertiary)' }} />
                      <span>Planos & Assinatura</span>
                    </button>
                  )}

                  {onOpenClubOnboarding && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenClubOnboarding();
                      }}
                      className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium cursor-pointer"
                    >
                      <Building2 className="w-4 h-4" style={{ color: 'var(--md-sys-color-secondary)' }} />
                      <span>Cadastrar Nova Agremiação</span>
                    </button>
                  )}

                  <a
                    href={api.getDocsUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium"
                  >
                    <FileCode2 className="w-4 h-4" style={{ color: 'var(--md-sys-color-primary)' }} />
                    <span className="flex-1 text-left">Docs da API (Swagger)</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      openLoginModal();
                    }}
                    className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 opacity-70" />
                    <span>Trocar de Perfil / Conta</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      logout();
                    }}
                    style={{ color: 'var(--md-sys-color-error)' }}
                    className="m3-state-layer w-full flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl font-medium cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Encerrar Sessão (Sair)</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={openLoginModal}
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
              className="m3-state-layer inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Entrar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
