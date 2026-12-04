import React from 'react';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { NivelAcesso } from '../types';
import { M3Card } from './ui/M3Card';
import { M3Button } from './ui/M3Button';

interface AcessoRestritoProps {
  moduloNome: string;
  papelNecessario: string;
  onGoBack: () => void;
}

const ROLE_LABELS: Record<NivelAcesso, string> = {
  atleta: 'Atleta / Elenco',
  tecnico: 'Comissão Técnica',
  financeiro: 'Tesoureiro do Dia',
  almoxarifado: 'Almoxarifado & Patrimônio',
  geral: 'Diretoria / Gestão Geral',
  root: 'Super Administrador ROOT',
  gestor: 'Gestor da Agremiação (Whitelabel)',
};

export const AcessoRestrito: React.FC<AcessoRestritoProps> = ({
  moduloNome,
  papelNecessario,
  onGoBack,
}) => {
  const { user, activeRole, openLoginModal } = useAuth();

  return (
    <M3Card variant="outlined" className="p-6 sm:p-8 text-center max-w-lg mx-auto my-8 rounded-[28px]">
      <div
        style={{
          backgroundColor: 'var(--md-sys-color-tertiary-container)',
          color: 'var(--md-sys-color-on-tertiary-container)',
        }}
        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
      >
        <ShieldAlert className="w-8 h-8" />
      </div>

      <h2 className="text-xl font-bold font-m3-display tracking-tight mb-2">
        Acesso Restrito: {moduloNome}
      </h2>

      <p
        className="text-sm leading-relaxed mb-6"
        style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
      >
        Este módulo possui governança estrita de vestiário e requer permissão de{' '}
        <strong style={{ color: 'var(--md-sys-color-tertiary)' }} className="font-semibold">
          {papelNecessario}
        </strong>
        .
      </p>

      <div
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-high)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
        className="rounded-2xl p-4 mb-6 text-xs border text-left flex items-center justify-between gap-3"
      >
        <div>
          <span
            className="block text-[11px] font-medium uppercase tracking-wider"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            Seu Usuário Atual
          </span>
          <span className="font-semibold text-sm">
            {user ? user.name : 'Visitante não autenticado'}
          </span>
        </div>
        <div className="text-right">
          <span
            className="block text-[11px] font-medium uppercase tracking-wider mb-1"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            Papel Ativo
          </span>
          <span
            style={{
              backgroundColor: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
            }}
            className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium"
          >
            {ROLE_LABELS[activeRole] || activeRole}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <M3Button
          variant="tonal"
          onClick={onGoBack}
          icon={<ArrowLeft className="w-4 h-4" />}
          className="w-full sm:w-auto"
        >
          Voltar para Ficha do Jogo
        </M3Button>

        <M3Button
          variant="filled"
          onClick={openLoginModal}
          icon={<LogIn className="w-4 h-4" />}
          className="w-full sm:w-auto"
        >
          Trocar de Conta / Login
        </M3Button>
      </div>
    </M3Card>
  );
};
