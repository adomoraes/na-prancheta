import React, { useState, useEffect } from 'react';
import { Evento, Atleta, EventoPresenca } from '../types';
import { Shield, Users, Share2, CheckCircle2, Loader2 } from 'lucide-react';
import { M3Card } from './ui/M3Card';
import { M3Button } from './ui/M3Button';
import { M3Snackbar } from './ui/M3Snackbar';

interface PranchetaTecnicaProps {
  evento: Evento;
  atletas: Atleta[];
  presencas: EventoPresenca[];
  titularesIds?: string[];
  onSaveEscalacao?: (titularesIds: string[]) => Promise<void>;
  apiConnected?: boolean;
}

export const PranchetaTecnica: React.FC<PranchetaTecnicaProps> = ({
  atletas,
  presencas,
  titularesIds: initialTitularesIds,
  onSaveEscalacao,
}) => {
  const confirmadosIds = new Set(
    presencas.filter((p) => p.status === 'confirmado').map((p) => p.atleta_id)
  );
  const atletasConfirmados = atletas.filter((a) => confirmadosIds.has(a.id));

  const [titularesIds, setTitularesIds] = useState<string[]>(() => {
    if (initialTitularesIds && initialTitularesIds.length > 0) return initialTitularesIds;
    return atletasConfirmados
      .filter((a) => !a.chegou_em?.includes('Atrasado'))
      .slice(0, 11)
      .map((a) => a.id);
  });

  useEffect(() => {
    if (initialTitularesIds && initialTitularesIds.length > 0) {
      setTitularesIds(initialTitularesIds);
    }
  }, [initialTitularesIds]);

  const [notifiedPrelecao, setNotifiedPrelecao] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState<string | null>(null);

  const toggleTitular = async (atleta: Atleta) => {
    if (atleta.chegou_em?.includes('Atrasado')) {
      setSnackbarMsg(
        `Regra T-35: ${atleta.apelido || atleta.nome} atrasou na preleção e deve iniciar no banco.`
      );
      return;
    }

    let nextIds: string[];
    if (titularesIds.includes(atleta.id)) {
      nextIds = titularesIds.filter((id) => id !== atleta.id);
    } else {
      if (titularesIds.length >= 11) {
        setSnackbarMsg('Limite de 11 titulares atingido. Remova um titular antes de adicionar outro.');
        return;
      }
      nextIds = [...titularesIds, atleta.id];
    }
    setTitularesIds(nextIds);
    if (onSaveEscalacao) {
      onSaveEscalacao(nextIds).catch((err) => console.warn('Sync escalação background:', err));
    }
  };

  const titulares = atletasConfirmados.filter((a) => titularesIds.includes(a.id));
  const reservas = atletasConfirmados.filter((a) => !titularesIds.includes(a.id));

  const handleDivulgar = async () => {
    try {
      setIsSaving(true);
      if (onSaveEscalacao) {
        await onSaveEscalacao(titularesIds);
      }
      setNotifiedPrelecao(true);
      setSnackbarMsg('Escalação liberada na preleção de T-35!');
      setTimeout(() => setNotifiedPrelecao(false), 3000);
    } catch (err: any) {
      setSnackbarMsg(err.message || 'Erro ao sincronizar escalação na API');
    } finally {
      setIsSaving(false);
    }
  };

  const renderPlayerNode = (atleta: Atleta, roleLabel?: string, accentVar = 'var(--md-sys-color-primary)') => (
    <div
      key={atleta.id}
      onClick={() => toggleTitular(atleta)}
      className="group cursor-pointer flex flex-col items-center touch-target p-1"
    >
      <div
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-highest)',
          color: 'var(--md-sys-color-on-surface)',
          borderColor: accentVar,
          boxShadow: 'var(--md-sys-elevation-1)',
        }}
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 font-bold text-xs flex items-center justify-center transition-transform group-hover:scale-105"
      >
        {atleta.numero_camisa}
      </div>
      <span
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-high)',
          color: 'var(--md-sys-color-on-surface)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
        className="text-[10px] font-semibold border px-2 py-0.5 rounded-full mt-1 truncate max-w-[75px] sm:max-w-[90px] text-center"
      >
        {atleta.apelido || atleta.nome}
      </span>
      <span className="text-[9px] font-semibold mt-0.5" style={{ color: accentVar }}>
        {roleLabel || atleta.posicao_principal}
      </span>
    </div>
  );

  return (
    <>
      <M3Card variant="outlined" className="p-4 sm:p-6 mb-6 rounded-[24px]">
        {/* Header */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-start gap-3">
            <span
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            >
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-m3-display tracking-tight">
                Prancheta Tática — Comissão Técnica
              </h2>
              <p
                className="text-xs mt-0.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Escalação oficial revelada na preleção de T-35 min no vestiário
              </p>
            </div>
          </div>

          <M3Button
            variant="filled"
            onClick={handleDivulgar}
            disabled={isSaving}
            icon={
              isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : notifiedPrelecao ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Share2 className="w-4 h-4" />
              )
            }
          >
            {isSaving
              ? 'Sincronizando...'
              : notifiedPrelecao
              ? 'Escalação Liberada!'
              : 'Liberar Escalação (T-35)'}
          </M3Button>
        </div>

        {/* Status Tático */}
        <div
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
          className="my-4 p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs">
            <span
              style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
              className="w-2 h-2 rounded-full"
            />
            <span className="font-bold">Formação Tática 4-3-3</span>
            <span style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              ({titulares.length}/11 Titulares definidos)
            </span>
          </div>
          <span
            style={{
              backgroundColor: 'var(--md-sys-color-tertiary-container)',
              color: 'var(--md-sys-color-on-tertiary-container)',
            }}
            className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
          >
            Trava de Atraso Ativa (T-35)
          </span>
        </div>

        {/* Campo Tático Tonal M3 */}
        <div
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
          className="relative w-full rounded-3xl p-2 sm:p-5 border overflow-hidden mb-5 select-none"
        >
          {/* Linhas do Campo */}
          <div
            className="absolute inset-3 border rounded-2xl pointer-events-none opacity-25"
            style={{ borderColor: 'var(--md-sys-color-primary)' }}
          />
          <div
            className="absolute top-1/2 left-3 right-3 h-px -translate-y-1/2 pointer-events-none opacity-25"
            style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 sm:w-24 h-20 sm:h-24 border rounded-full pointer-events-none opacity-25"
            style={{ borderColor: 'var(--md-sys-color-primary)' }}
          />

          <div className="relative z-10 flex flex-col justify-between min-h-[440px] sm:min-h-[480px] py-3">
            <div className="flex justify-around items-center px-1 sm:px-4">
              {titulares.slice(8, 11).map((a) => renderPlayerNode(a, undefined, 'var(--md-sys-color-primary)'))}
            </div>
            <div className="flex justify-around items-center px-2 sm:px-6">
              {titulares.slice(5, 8).map((a) => renderPlayerNode(a, undefined, 'var(--md-sys-color-secondary)'))}
            </div>
            <div className="flex justify-between items-center px-1 sm:px-3">
              {titulares.slice(1, 5).map((a) => renderPlayerNode(a, undefined, 'var(--md-sys-color-tertiary)'))}
            </div>
            <div className="flex justify-center items-center">
              {titulares.slice(0, 1).map((a) => renderPlayerNode(a, 'Goleiro Titular', 'var(--md-sys-color-primary)'))}
            </div>
          </div>
        </div>

        {/* Banco de Reservas */}
        <div
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
          className="p-3.5 sm:p-4 rounded-2xl border"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4" style={{ color: 'var(--md-sys-color-on-surface-variant)' }} />
              <span>Banco de Reservas ({reservas.length} atletas)</span>
            </div>
            <span
              className="text-[11px] hidden sm:inline"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Toque para promover a titular
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
            {reservas.map((atleta) => {
              const isLate = atleta.chegou_em?.includes('Atrasado');

              return (
                <div
                  key={atleta.id}
                  onClick={() => toggleTitular(atleta)}
                  style={{
                    backgroundColor: isLate
                      ? 'var(--md-sys-color-error-container)'
                      : 'var(--md-sys-color-surface-container-high)',
                    color: isLate
                      ? 'var(--md-sys-color-on-error-container)'
                      : 'var(--md-sys-color-on-surface)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                  className="m3-state-layer min-h-[48px] p-2.5 rounded-2xl border cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      style={{
                        backgroundColor: 'var(--md-sys-color-secondary-container)',
                        color: 'var(--md-sys-color-on-secondary-container)',
                      }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0"
                    >
                      {atleta.numero_camisa || '-'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate leading-tight">
                        {atleta.apelido || atleta.nome}
                      </p>
                      <p className="text-[10px] opacity-80">{atleta.posicao_principal}</p>
                    </div>
                  </div>
                  {isLate && (
                    <span
                      style={{
                        backgroundColor: 'var(--md-sys-color-error)',
                        color: 'var(--md-sys-color-on-error)',
                      }}
                      className="text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0"
                    >
                      Atrasado
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </M3Card>

      <M3Snackbar message={snackbarMsg} onClose={() => setSnackbarMsg(null)} />
    </>
  );
};
