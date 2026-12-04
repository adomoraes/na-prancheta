import React, { useState, useEffect } from 'react';
import { Evento } from '../types';
import {
  Clock,
  CheckCircle2,
  Activity,
  Flame,
  ShieldAlert,
  ChevronDown,
} from 'lucide-react';
import { M3Card } from './ui/M3Card';

interface VestiarioTimelineProps {
  evento: Evento;
}

export const VestiarioTimeline: React.FC<VestiarioTimelineProps> = () => {
  const [selectedProtocolPhase, setSelectedProtocolPhase] = useState<number | null>(null);
  const [countdownMinutes, setCountdownMinutes] = useState(38);

  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('naprancheta_protocolo_expanded');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const toggleExpanded = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('naprancheta_protocolo_expanded', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownMinutes((prev) => (prev > 0 ? prev - 1 : 0));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  let currentMilestone = 'T-50';
  let badgeStyle: React.CSSProperties = {
    backgroundColor: 'var(--md-sys-color-tertiary-container)',
    color: 'var(--md-sys-color-on-tertiary-container)',
  };

  if (countdownMinutes <= 25) {
    currentMilestone = 'T-25: Aquecimento em Campo';
    badgeStyle = {
      backgroundColor: 'var(--md-sys-color-primary-container)',
      color: 'var(--md-sys-color-on-primary-container)',
    };
  } else if (countdownMinutes <= 35) {
    currentMilestone = 'T-35: Preleção & Escalação';
    badgeStyle = {
      backgroundColor: 'var(--md-sys-color-error-container)',
      color: 'var(--md-sys-color-on-error-container)',
    };
  } else if (countdownMinutes <= 50) {
    currentMilestone = 'T-50: Vestiário Obrigatório';
  }

  return (
    <M3Card variant="filled" className="p-4 sm:p-5 mb-6 rounded-[24px]">
      {/* Header do Cronômetro com Toggle */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isExpanded ? 'pb-4 border-b' : ''
        }`}
        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
      >
        <div
          onClick={toggleExpanded}
          className="cursor-pointer select-none flex items-start gap-3"
          title={isExpanded ? 'Clique para recolher o protocolo' : 'Clique para expandir o protocolo'}
        >
          <span
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl shrink-0"
          >
            <Clock className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-bold font-m3-display tracking-tight">
              Protocolo Oficial de Vestiário
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Cronograma estrito de preparação física, tática e disciplina do elenco
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-high)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border"
          >
            <div className="text-right">
              <div
                className="text-[10px] uppercase font-medium tracking-wider"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Faltam para o jogo
              </div>
              <div className="text-sm font-bold font-mono tabular-nums">
                T - {countdownMinutes} min
              </div>
            </div>
            <span
              style={badgeStyle}
              className="text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
            >
              {currentMilestone}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleExpanded}
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-high)',
              color: 'var(--md-sys-color-on-surface)',
            }}
            className="m3-state-layer flex items-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-medium shrink-0 cursor-pointer"
            title={isExpanded ? 'Recolher detalhes do protocolo' : 'Expandir detalhes do protocolo'}
            aria-expanded={isExpanded}
          >
            <span className="hidden sm:inline">{isExpanded ? 'Recolher' : 'Detalhes'}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {/* Regra Fundamental do Atraso */}
          <div
            style={{
              backgroundColor: 'var(--md-sys-color-error-container)',
              color: 'var(--md-sys-color-on-error-container)',
            }}
            className="rounded-2xl p-3.5 flex items-start gap-3"
          >
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <strong className="uppercase tracking-wide mr-1.5">
                Regra Fundamental do Atraso:
              </strong>
              Atleta que não estiver no vestiário com uniforme e calçado trocados até{' '}
              <strong className="underline">T-35 min</strong> (início da preleção) iniciará a
              partida <strong>compulsoriamente no banco de reservas</strong>, independentemente de
              ser titular habitual.
            </div>
          </div>

          {/* Linha do Tempo dos Marcos */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {[
              {
                id: 1,
                tag: 'T - 1h 10m',
                title: 'Comissão & Malas',
                desc: 'Chegada da comissão técnica e malas oficiais do time no vestiário.',
                active: countdownMinutes <= 70,
                icon: CheckCircle2,
                tone: 'secondary',
              },
              {
                id: 2,
                tag: 'T - 50 min',
                title: 'Chegada de Todos',
                desc: 'Todos os atletas presentes para troca de roupa, caneleira e calçados.',
                active: countdownMinutes <= 50,
                icon: Clock,
                tone: 'tertiary',
                badge: 'OBRIGATÓRIO',
              },
              {
                id: 3,
                tag: 'T - 35 min',
                title: 'Preleção & Escalação',
                desc: 'Revelação dos 11 titulares, orientações de bola parada e grito de guerra.',
                active: countdownMinutes <= 35,
                icon: Flame,
                tone: 'error',
              },
              {
                id: 4,
                tag: 'T - 25 min',
                title: 'Aquecimento Fisiológico',
                desc: 'Saída a campo com titulares e reservas em 4 etapas contra lesões.',
                active: countdownMinutes <= 25,
                icon: Activity,
                tone: 'primary',
              },
            ].map((phase) => {
              const Icon = phase.icon;
              const isSelected = selectedProtocolPhase === phase.id;
              const containerBg = phase.active
                ? `var(--md-sys-color-${phase.tone}-container)`
                : 'var(--md-sys-color-surface-container-low)';
              const containerFg = phase.active
                ? `var(--md-sys-color-on-${phase.tone}-container)`
                : 'var(--md-sys-color-on-surface)';

              return (
                <div
                  key={phase.id}
                  onClick={() => setSelectedProtocolPhase(isSelected ? null : phase.id)}
                  style={{
                    backgroundColor: containerBg,
                    color: containerFg,
                    borderColor: isSelected
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                  }}
                  className="m3-state-layer cursor-pointer rounded-2xl p-3.5 border transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                        color: 'var(--md-sys-color-on-surface)',
                      }}
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                    >
                      {phase.tag}
                    </span>
                    {phase.badge ? (
                      <span className="text-[10px] font-bold tracking-wider">{phase.badge}</span>
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="text-xs font-bold">{phase.title}</div>
                  <p className="text-[11px] opacity-85 mt-1 leading-snug">{phase.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Sequência Fisiológica Detalhada do Aquecimento (T-25) */}
          <div
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
            className="border rounded-2xl p-3.5"
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4" style={{ color: 'var(--md-sys-color-primary)' }} />
                <span
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{ color: 'var(--md-sys-color-primary)' }}
                >
                  Sequência Fisiológica de Campo (T-25 ao T-0)
                </span>
              </div>
              <span
                className="text-[11px]"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Prevenção de estiramento
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
              {[
                { step: '1. Ativação (5-8 min)', desc: 'Cones, escadinha e posse curta para elevação térmica.' },
                { step: '2. Mobilidade (5 min)', desc: 'Soltura de quadril, joelhos e tornozelos aquecidos.' },
                { step: '3. Dinâmica (8 min)', desc: 'Rondo / bobinho em espaço reduzido (limite 2 toques).' },
                { step: '4. Técnica (8 min)', desc: 'Finalizações e cruzamentos focados nos 11 titulares.' },
              ].map((item) => (
                <div
                  key={item.step}
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-high)',
                  }}
                  className="p-3 rounded-xl"
                >
                  <div
                    className="font-semibold text-[11px] mb-0.5"
                    style={{ color: 'var(--md-sys-color-primary)' }}
                  >
                    {item.step}
                  </div>
                  <div
                    className="text-[11px] leading-snug"
                    style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                  >
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </M3Card>
  );
};
