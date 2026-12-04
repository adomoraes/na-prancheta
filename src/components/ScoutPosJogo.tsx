import React, { useState } from 'react';
import { Evento, EventoScout, Atleta, EventoPresenca } from '../types';
import { Trophy, Plus, Minus, Star, PackageCheck } from 'lucide-react';
import { M3Card } from './ui/M3Card';
import { M3Button } from './ui/M3Button';

interface ScoutPosJogoProps {
  evento: Evento;
  atletas: Atleta[];
  presencas: EventoPresenca[];
  scoutList: EventoScout[];
  onUpdateScout: (scout: EventoScout) => void;
}

export const ScoutPosJogo: React.FC<ScoutPosJogoProps> = ({
  evento,
  atletas,
  presencas,
  scoutList,
  onUpdateScout,
}) => {
  const [selectedAtletaId, setSelectedAtletaId] = useState<string>(
    atletas[9]?.id || atletas[0]?.id
  );

  const confirmadosIds = new Set(
    presencas.filter((p) => p.status === 'confirmado').map((p) => p.atleta_id)
  );
  const atletasParticipantes = atletas.filter((a) => confirmadosIds.has(a.id));

  const currentScout: EventoScout =
    scoutList.find((s) => s.atleta_id === selectedAtletaId) || {
      id: `scout-${selectedAtletaId}`,
      evento_id: evento.id,
      atleta_id: selectedAtletaId,
      minutos_jogados: 40,
      gols: 0,
      assistencias: 0,
      cartao_amarelo: 0,
      cartao_vermelho: 0,
      foi_mvp: false,
      gols_sofridos: 0,
    };

  const updateField = (field: keyof EventoScout, delta: number) => {
    const val = (currentScout[field] as number) + delta;
    if (val < 0) return;
    onUpdateScout({ ...currentScout, [field]: val });
  };

  const toggleMvp = () => {
    onUpdateScout({ ...currentScout, foi_mvp: !currentScout.foi_mvp });
  };

  const selectedAtleta = atletas.find((a) => a.id === selectedAtletaId);

  const totalGolsTime = scoutList.reduce((acc, s) => acc + s.gols, 0);
  const totalAssistenciasTime = scoutList.reduce((acc, s) => acc + s.assistencias, 0);
  const mvpAtleta = atletas.find(
    (a) => a.id === scoutList.find((s) => s.foi_mvp)?.atleta_id
  );

  return (
    <M3Card variant="outlined" className="p-4 sm:p-6 mb-6 rounded-[24px]">
      {/* Topo */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
      >
        <div className="flex items-start gap-3">
          <span
            style={{
              backgroundColor: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
            }}
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          >
            <Trophy className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold font-m3-display tracking-tight">
              Scout Pós-Jogo Simplificado
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Lançamento expresso em menos de 2 minutos: gols, passes, cartões e Craque do Jogo (MVP)
            </p>
          </div>
        </div>

        {/* Resumo do Placar */}
        <div
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-high)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
          className="flex items-center gap-3 px-4 py-2 rounded-2xl border self-start sm:self-auto"
        >
          <div className="text-center">
            <div
              className="text-[10px] uppercase font-medium"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Gols
            </div>
            <div
              className="text-lg font-bold font-mono tabular-nums"
              style={{ color: 'var(--md-sys-color-primary)' }}
            >
              {totalGolsTime}
            </div>
          </div>
          <div className="h-6 w-px" style={{ backgroundColor: 'var(--md-sys-color-outline-variant)' }} />
          <div className="text-center">
            <div
              className="text-[10px] uppercase font-medium"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Assistências
            </div>
            <div
              className="text-lg font-bold font-mono tabular-nums"
              style={{ color: 'var(--md-sys-color-secondary)' }}
            >
              {totalAssistenciasTime}
            </div>
          </div>
          {mvpAtleta && (
            <>
              <div
                className="h-6 w-px"
                style={{ backgroundColor: 'var(--md-sys-color-outline-variant)' }}
              />
              <div className="text-center">
                <div
                  className="text-[10px] uppercase font-bold flex items-center justify-center gap-1"
                  style={{ color: 'var(--md-sys-color-tertiary)' }}
                >
                  <Star className="w-3 h-3 fill-current" /> MVP
                </div>
                <div className="text-xs font-bold truncate max-w-[80px]">
                  {mvpAtleta.apelido || mvpAtleta.nome}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Seletor Rápido de Atleta */}
      <div className="my-4">
        <div
          className="text-xs font-bold uppercase tracking-wider mb-2"
          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
        >
          1. Selecione o Atleta para Lançamento
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {atletasParticipantes.map((atleta) => {
            const hasStats = scoutList.some(
              (s) => s.atleta_id === atleta.id && (s.gols > 0 || s.assistencias > 0 || s.foi_mvp)
            );
            const isSelected = atleta.id === selectedAtletaId;

            return (
              <button
                key={atleta.id}
                type="button"
                onClick={() => setSelectedAtletaId(atleta.id)}
                style={{
                  backgroundColor: isSelected
                    ? 'var(--md-sys-color-secondary-container)'
                    : 'var(--md-sys-color-surface-container-low)',
                  color: isSelected
                    ? 'var(--md-sys-color-on-secondary-container)'
                    : 'var(--md-sys-color-on-surface)',
                  borderColor: isSelected
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-outline-variant)',
                }}
                className="m3-state-layer flex-shrink-0 px-3 py-2 rounded-2xl border text-left flex items-center gap-2 cursor-pointer"
              >
                <div
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                    color: 'var(--md-sys-color-on-surface)',
                  }}
                  className="w-7 h-7 rounded-xl font-bold text-xs flex items-center justify-center shrink-0"
                >
                  {atleta.numero_camisa || '•'}
                </div>
                <div>
                  <div className="text-xs font-bold truncate max-w-[100px]">
                    {atleta.apelido || atleta.nome}
                  </div>
                  <div className="text-[10px] opacity-80">{atleta.posicao_principal}</div>
                </div>
                {hasStats && (
                  <span
                    style={{ backgroundColor: 'var(--md-sys-color-tertiary)' }}
                    className="w-2 h-2 rounded-full shrink-0"
                    title="Possui scout lançado"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Painel de Contadores */}
      {selectedAtleta && (
        <div
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
          className="p-4 rounded-2xl border mb-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
                className="w-10 h-10 rounded-xl font-bold flex items-center justify-center text-sm"
              >
                #{selectedAtleta.numero_camisa}
              </div>
              <div>
                <div className="text-sm font-bold flex items-center gap-2">
                  <span>{selectedAtleta.nome}</span>
                  {selectedAtleta.apelido && (
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--md-sys-color-primary)' }}
                    >
                      ({selectedAtleta.apelido})
                    </span>
                  )}
                </div>
                <div
                  className="text-xs"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  {selectedAtleta.posicao_principal}
                </div>
              </div>
            </div>

            <M3Button
              variant={currentScout.foi_mvp ? 'filled' : 'outlined'}
              size="sm"
              onClick={toggleMvp}
              icon={<Star className={`w-4 h-4 ${currentScout.foi_mvp ? 'fill-current' : ''}`} />}
              style={
                currentScout.foi_mvp
                  ? {
                      backgroundColor: 'var(--md-sys-color-tertiary)',
                      color: 'var(--md-sys-color-on-tertiary)',
                    }
                  : undefined
              }
            >
              {currentScout.foi_mvp ? 'Eleito MVP do Jogo!' : 'Eleger Craque (MVP)'}
            </M3Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: 'Gols',
                value: currentScout.gols,
                field: 'gols' as keyof EventoScout,
                step: 1,
                accent: 'var(--md-sys-color-primary)',
                onAccent: 'var(--md-sys-color-on-primary)',
              },
              {
                label: 'Assistências',
                value: currentScout.assistencias,
                field: 'assistencias' as keyof EventoScout,
                step: 1,
                accent: 'var(--md-sys-color-secondary)',
                onAccent: 'var(--md-sys-color-on-secondary)',
              },
              {
                label: 'Minutagem',
                value: `${currentScout.minutos_jogados}'`,
                field: 'minutos_jogados' as keyof EventoScout,
                step: 5,
                accent: 'var(--md-sys-color-secondary-container)',
                onAccent: 'var(--md-sys-color-on-secondary-container)',
              },
              {
                label: 'C. Amarelo',
                value: currentScout.cartao_amarelo,
                field: 'cartao_amarelo' as keyof EventoScout,
                step: 1,
                accent: 'var(--md-sys-color-tertiary)',
                onAccent: 'var(--md-sys-color-on-tertiary)',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-high)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
                className="p-3 rounded-2xl border text-center"
              >
                <div
                  className="text-xs font-bold uppercase mb-1"
                  style={{ color: stat.accent }}
                >
                  {stat.label}
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums my-1">
                  {stat.value}
                </div>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => updateField(stat.field, -stat.step)}
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                      color: 'var(--md-sys-color-on-surface)',
                    }}
                    className="m3-state-layer w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs cursor-pointer"
                  >
                    {stat.step === 5 ? '-5' : <Minus className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField(stat.field, stat.step)}
                    style={{
                      backgroundColor: stat.accent,
                      color: stat.onAccent,
                    }}
                    className="m3-state-layer w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs cursor-pointer"
                  >
                    {stat.step === 5 ? '+5' : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Protocolo de Pós-Jogo */}
      <div
        style={{
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        }}
        className="rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
      >
        <div className="flex items-start gap-2.5">
          <PackageCheck className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase tracking-wide block">
              Protocolo Pós-Jogo Obrigatório:
            </span>
            Roda de 3 min sem discussões ríspidas • Uniformes entregues do lado correto na mala •
            Resenha liberada somente após fechamento das malas pelo almoxarifado.
          </div>
        </div>
        <span
          style={{
            backgroundColor: 'var(--md-sys-color-primary)',
            color: 'var(--md-sys-color-on-primary)',
          }}
          className="px-3 py-1 rounded-full font-semibold shrink-0 self-start sm:self-auto"
        >
          Protocolo Ativo
        </span>
      </div>
    </M3Card>
  );
};
