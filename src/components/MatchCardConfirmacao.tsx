import React, { useState } from 'react';
import { Evento, EventoPresenca, StatusConfirmacao } from '../types';
import {
  MapPin,
  Shirt,
  Calendar,
  DollarSign,
  UserCheck,
  Check,
  X,
  HelpCircle,
} from 'lucide-react';
import { M3Card } from './ui/M3Card';
import { M3Chip } from './ui/M3Chip';
import { M3SegmentedButton } from './ui/M3SegmentedButton';

interface MatchCardConfirmacaoProps {
  evento: Evento;
  presencas: EventoPresenca[];
  onUpdatePresenca: (atletaId: string, status: StatusConfirmacao) => void;
  currentAtletaId: string;
}

export const MatchCardConfirmacao: React.FC<MatchCardConfirmacaoProps> = ({
  evento,
  presencas,
  onUpdatePresenca,
  currentAtletaId,
}) => {
  const [filter, setFilter] = useState<'todos' | 'confirmado' | 'duvida'>('todos');

  const minhaPresenca = presencas.find((p) => p.atleta_id === currentAtletaId);
  const statusAtual = minhaPresenca?.status || 'duvida';

  const confirmadosCount = presencas.filter((p) => p.status === 'confirmado').length;
  const duvidasCount = presencas.filter((p) => p.status === 'duvida').length;
  const recusadosCount = presencas.filter((p) => p.status === 'recusado').length;

  const dataFormatada = new Date(evento.data_hora).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  const horaFormatada = new Date(evento.data_hora).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const filteredPresencas = presencas.filter((p) => {
    if (filter === 'confirmado') return p.status === 'confirmado';
    if (filter === 'duvida') return p.status === 'duvida';
    return true;
  });

  const statusBadgeStyle: React.CSSProperties =
    statusAtual === 'confirmado'
      ? {
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        }
      : statusAtual === 'recusado'
      ? {
          backgroundColor: 'var(--md-sys-color-error-container)',
          color: 'var(--md-sys-color-on-error-container)',
        }
      : {
          backgroundColor: 'var(--md-sys-color-tertiary-container)',
          color: 'var(--md-sys-color-on-tertiary-container)',
        };

  return (
    <M3Card variant="outlined" className="overflow-hidden mb-6 rounded-[24px]">
      {/* Banner Principal do Jogo */}
      <div
        className="p-4 sm:p-6 border-b"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
            className="text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full"
          >
            {evento.tipo_evento.toUpperCase()}
          </span>
          <div
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--md-sys-color-primary)' }} />
            <span className="capitalize">{dataFormatada}</span> às{' '}
            <strong style={{ color: 'var(--md-sys-color-on-surface)' }}>{horaFormatada}</strong>
          </div>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold font-m3-display tracking-tight">
          {evento.titulo}
        </h2>

        <div className="flex items-center gap-2 mt-1 text-sm font-medium">
          <span style={{ color: 'var(--md-sys-color-primary)' }}>vs</span>
          <span className="font-bold">{evento.adversario || 'A definir'}</span>
        </div>

        {/* Local e GPS */}
        <div
          className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-start gap-2.5 text-xs">
            <MapPin
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--md-sys-color-primary)' }}
            />
            <div>
              <div className="font-semibold text-sm">{evento.local_nome}</div>
              <div style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Chegada ao vestiário: T-50 min
              </div>
            </div>
          </div>

          {evento.local_link_gps && (
            <a
              href={evento.local_link_gps}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                backgroundColor: 'var(--md-sys-color-secondary-container)',
                color: 'var(--md-sys-color-on-secondary-container)',
              }}
              className="m3-state-layer inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Abrir no Google Maps</span>
            </a>
          )}
        </div>

        {/* Informações de Vestiário & Uniforme */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-3 border-t"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div
            style={{ backgroundColor: 'var(--md-sys-color-surface-container-high)' }}
            className="flex items-center gap-3 p-3 rounded-2xl"
          >
            <Shirt className="w-4 h-4 shrink-0" style={{ color: 'var(--md-sys-color-primary)' }} />
            <div className="text-xs min-w-0">
              <div
                className="text-[10px] uppercase font-medium tracking-wider"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Kit de Uniforme
              </div>
              <div className="font-semibold truncate">
                {evento.fardamento_nome || 'Branco Oficial'}
              </div>
            </div>
          </div>

          <div
            style={{ backgroundColor: 'var(--md-sys-color-surface-container-high)' }}
            className="flex items-center gap-3 p-3 rounded-2xl"
          >
            <DollarSign
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--md-sys-color-tertiary)' }}
            />
            <div className="text-xs min-w-0">
              <div
                className="text-[10px] uppercase font-medium tracking-wider"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Tesoureiro & Vaquinha
              </div>
              <div className="font-semibold tabular-nums">
                R$ {evento.valor_taxa_jogo.toFixed(2)} • {evento.tesoureiro_nome?.split(' ')[0]}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmação de Presença de 1 TOQUE (M3 Segmented Button) */}
      <div
        className="p-4 sm:p-5 border-b"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <div
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Sua Presença no Jogo
            </div>
            <div className="text-sm font-semibold">Toque rápido para confirmar sua escalação</div>
          </div>
          <span style={statusBadgeStyle} className="text-xs font-semibold px-3 py-1 rounded-full">
            {statusAtual === 'confirmado'
              ? 'CONFIRMADO'
              : statusAtual === 'recusado'
              ? 'NÃO VOU'
              : 'DÚVIDA'}
          </span>
        </div>

        <M3SegmentedButton<StatusConfirmacao>
          className="w-full"
          value={statusAtual}
          onChange={(val) => onUpdatePresenca(currentAtletaId, val)}
          options={[
            { value: 'confirmado', label: 'Vou', icon: <Check className="w-4 h-4" /> },
            { value: 'recusado', label: 'Não Vou', icon: <X className="w-4 h-4" /> },
            { value: 'duvida', label: 'Dúvida', icon: <HelpCircle className="w-4 h-4" /> },
          ]}
        />
      </div>

      {/* Lista de Atletas do Elenco & Confirmações */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4" style={{ color: 'var(--md-sys-color-primary)' }} />
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider">
              Quadro de Presenças do Elenco
            </h3>
          </div>

          {/* M3 Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <M3Chip selected={filter === 'todos'} onClick={() => setFilter('todos')}>
              Todos ({presencas.length})
            </M3Chip>
            <M3Chip selected={filter === 'confirmado'} onClick={() => setFilter('confirmado')}>
              Confirmados ({confirmadosCount})
            </M3Chip>
            <M3Chip selected={filter === 'duvida'} onClick={() => setFilter('duvida')}>
              Dúvidas ({duvidasCount})
            </M3Chip>
            <span
              className="text-[11px] px-2 py-1 rounded-lg font-medium"
              style={{
                backgroundColor: 'var(--md-sys-color-error-container)',
                color: 'var(--md-sys-color-on-error-container)',
              }}
            >
              {recusadosCount} Não vão
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
          {filteredPresencas.map((presenca) => {
            const atleta = presenca.atleta;
            if (!atleta) return null;
            const isLate = atleta.chegou_em?.includes('Atrasado');

            return (
              <div
                key={presenca.id}
                style={{
                  backgroundColor:
                    presenca.status === 'confirmado'
                      ? 'var(--md-sys-color-surface-container-high)'
                      : 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  opacity: presenca.status === 'recusado' ? 0.65 : 1,
                }}
                className="p-3 rounded-2xl border flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div
                    style={{
                      backgroundColor: 'var(--md-sys-color-secondary-container)',
                      color: 'var(--md-sys-color-on-secondary-container)',
                    }}
                    className="w-8 h-8 rounded-xl font-bold flex items-center justify-center text-xs shrink-0"
                  >
                    {atleta.numero_camisa || '•'}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-semibold flex items-center gap-1.5">
                      <span className="truncate">{atleta.apelido || atleta.nome}</span>
                      {atleta.tipo_vinculo === 'convidado' && (
                        <span
                          style={{
                            backgroundColor: 'var(--md-sys-color-tertiary-container)',
                            color: 'var(--md-sys-color-on-tertiary-container)',
                          }}
                          className="text-[9px] px-1.5 py-0.5 rounded font-medium shrink-0"
                        >
                          Convidado
                        </span>
                      )}
                    </div>
                    <div
                      className="text-[11px] truncate"
                      style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                    >
                      {atleta.posicao_principal}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {presenca.status === 'confirmado' ? (
                    <div>
                      <span
                        style={{
                          backgroundColor: 'var(--md-sys-color-primary-container)',
                          color: 'var(--md-sys-color-on-primary-container)',
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      >
                        <Check className="w-2.5 h-2.5" /> Confirmado
                      </span>
                      {isLate && (
                        <div
                          className="text-[9px] font-bold mt-0.5"
                          style={{ color: 'var(--md-sys-color-error)' }}
                        >
                          Atrasou (Banco)
                        </div>
                      )}
                    </div>
                  ) : presenca.status === 'recusado' ? (
                    <span
                      style={{
                        backgroundColor: 'var(--md-sys-color-error-container)',
                        color: 'var(--md-sys-color-on-error-container)',
                      }}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    >
                      Não Vai
                    </span>
                  ) : (
                    <span
                      style={{
                        backgroundColor: 'var(--md-sys-color-tertiary-container)',
                        color: 'var(--md-sys-color-on-tertiary-container)',
                      }}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    >
                      Dúvida
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </M3Card>
  );
};
