import React, { useState } from 'react';
import { ShieldAlert, LogOut, RefreshCw } from 'lucide-react';
import { whitelabelService } from '../../services/whitelabelService';
import { M3Button } from '../ui/M3Button';

interface ImpersonationBannerProps {
  clubName: string;
  onExit: () => void;
}

export const ImpersonationBanner: React.FC<ImpersonationBannerProps> = ({
  clubName,
  onExit,
}) => {
  const [loading, setLoading] = useState(false);

  const handleStop = async () => {
    setLoading(true);
    try {
      await whitelabelService.stopImpersonate();
      onExit();
    } catch (err) {
      console.error('Erro ao encerrar personificação:', err);
      onExit();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--md-sys-color-tertiary-container)',
        color: 'var(--md-sys-color-on-tertiary-container)',
        boxShadow: 'var(--md-sys-elevation-1)',
      }}
      className="px-4 py-2 text-xs font-medium z-40 relative flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 min-w-0">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span className="truncate">
          <strong>Modo de Suporte ROOT Ativo:</strong> operando como a agremiação{' '}
          <span className="underline font-bold">{clubName}</span>.
        </span>
      </div>

      <M3Button
        type="button"
        variant="filled"
        size="sm"
        onClick={handleStop}
        disabled={loading}
        style={{
          backgroundColor: 'var(--md-sys-color-tertiary)',
          color: 'var(--md-sys-color-on-tertiary)',
        }}
        icon={loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
        className="shrink-0"
      >
        Encerrar Suporte
      </M3Button>
    </div>
  );
};
