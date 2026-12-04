import React, { useState } from 'react';
import { Evento, EventoColetaDia, EventoPresenca } from '../types';
import {
  DollarSign,
  CheckCircle,
  Clock,
  Copy,
  Check,
  Sparkles,
  Landmark,
  Loader2,
} from 'lucide-react';
import { M3Card } from './ui/M3Card';
import { M3Button } from './ui/M3Button';
import { M3Chip } from './ui/M3Chip';
import { M3Snackbar } from './ui/M3Snackbar';

interface TesoureiroColetaProps {
  evento: Evento;
  coletas: EventoColetaDia[];
  presencas: EventoPresenca[];
  onTogglePago: (atletaId: string) => void;
  onEncerrarVaquinha?: () => Promise<any>;
}

export const TesoureiroColeta: React.FC<TesoureiroColetaProps> = ({
  evento,
  coletas,
  presencas,
  onTogglePago,
  onEncerrarVaquinha,
}) => {
  const [filter, setFilter] = useState<'todos' | 'pendentes' | 'pagos'>('todos');
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedResumo, setCopiedResumo] = useState(false);
  const [isEncerrando, setIsEncerrando] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState<string | null>(null);
  const [encerradoInfo, setEncerradoInfo] = useState<{
    saldoExcedente: number;
    saldoGeral: number;
  } | null>(null);

  const handleEncerrar = async () => {
    if (!onEncerrarVaquinha) return;
    if (
      !window.confirm(
        'Deseja encerrar a vaquinha desta partida? A taxa de arbitragem será liquidada e qualquer excedente será transferido automaticamente para o Caixa Geral da equipe.'
      )
    ) {
      return;
    }
    try {
      setIsEncerrando(true);
      const res = await onEncerrarVaquinha();
      setEncerradoInfo({
        saldoExcedente: (res?.saldo_excedente_centavos || 0) / 100,
        saldoGeral: (res?.saldo_geral_equipe_centavos || 0) / 100,
      });
      setSnackbarMsg('Vaquinha liquidada e saldo creditado no Caixa Geral!');
    } catch (err: any) {
      setSnackbarMsg(err.message || 'Erro ao encerrar vaquinha na API');
    } finally {
      setIsEncerrando(false);
    }
  };

  const confirmadosIds = new Set(
    presencas.filter((p) => p.status === 'confirmado').map((p) => p.atleta_id)
  );
  const coletasConfirmados = coletas.filter((c) => confirmadosIds.has(c.atleta_id));

  const totalEsperado = coletasConfirmados.length * evento.valor_taxa_jogo;
  const totalArrecadado = coletasConfirmados
    .filter((c) => c.pago)
    .reduce((sum, c) => sum + c.valor_pago, 0);
  const totalPendente = totalEsperado - totalArrecadado;

  const pagosCount = coletasConfirmados.filter((c) => c.pago).length;
  const pendentesCount = coletasConfirmados.filter((c) => !c.pago).length;
  const percentualArrecadado = totalEsperado > 0 ? (totalArrecadado / totalEsperado) * 100 : 0;

  const chavePixTesoureiro = '11943210987';

  const handleCopyPix = () => {
    navigator.clipboard.writeText(chavePixTesoureiro);
    setCopiedPix(true);
    setSnackbarMsg('Chave PIX copiada para a área de transferência');
    setTimeout(() => setCopiedPix(false), 2000);
  };

  const handleCopyResumoWhatsApp = () => {
    let text = `⚽ *NA PRANCHETA — VAQUINHA DO JOGO*\n`;
    text += `Partida: ${evento.titulo}\n`;
    text += `Taxa por Atleta: R$ ${evento.valor_taxa_jogo.toFixed(2)}\n`;
    text += `Arrecadado: R$ ${totalArrecadado.toFixed(2)} / R$ ${totalEsperado.toFixed(2)}\n`;
    text += `PIX Tesoureiro (${evento.tesoureiro_nome}): ${chavePixTesoureiro}\n\n`;
    text += `*Pendentes (${pendentesCount}):*\n`;
    coletasConfirmados
      .filter((c) => !c.pago)
      .forEach((c) => {
        const at = presencas.find((p) => p.atleta_id === c.atleta_id)?.atleta;
        text += `❌ ${at?.apelido || at?.nome || 'Atleta'}\n`;
      });
    text += `\n*Pagos (${pagosCount}):*\n`;
    coletasConfirmados
      .filter((c) => c.pago)
      .forEach((c) => {
        const at = presencas.find((p) => p.atleta_id === c.atleta_id)?.atleta;
        text += `✅ ${at?.apelido || at?.nome || 'Atleta'}\n`;
      });

    navigator.clipboard.writeText(text);
    setCopiedResumo(true);
    setSnackbarMsg('Resumo formatado copiado para o WhatsApp!');
    setTimeout(() => setCopiedResumo(false), 2000);
  };

  const filteredColetas = coletasConfirmados.filter((c) => {
    if (filter === 'pagos') return c.pago;
    if (filter === 'pendentes') return !c.pago;
    return true;
  });

  return (
    <>
      <M3Card variant="outlined" className="p-4 sm:p-6 mb-6 rounded-[24px]">
        {/* Topo */}
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-start gap-3">
            <span
              style={{
                backgroundColor: 'var(--md-sys-color-tertiary-container)',
                color: 'var(--md-sys-color-on-tertiary-container)',
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            >
              <DollarSign className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-m3-display tracking-tight">
                Painel do Tesoureiro do Dia
              </h2>
              <p
                className="text-xs mt-0.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Arrecadação da taxa de arbitragem e rateio dos confirmados no jogo
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <M3Button
              variant="outlined"
              size="sm"
              onClick={handleCopyPix}
              icon={copiedPix ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            >
              {copiedPix ? 'PIX Copiado!' : 'Copiar Chave PIX'}
            </M3Button>

            <M3Button
              variant="tonal"
              size="sm"
              onClick={handleCopyResumoWhatsApp}
              icon={
                copiedResumo ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />
              }
            >
              {copiedResumo ? 'Copiado p/ Zap!' : 'Resumo WhatsApp'}
            </M3Button>

            {onEncerrarVaquinha && (
              <M3Button
                variant="filled"
                size="sm"
                onClick={handleEncerrar}
                disabled={isEncerrando || !!encerradoInfo}
                icon={
                  isEncerrando ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : encerradoInfo ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Landmark className="w-3.5 h-3.5" />
                  )
                }
              >
                {isEncerrando
                  ? 'Fechando...'
                  : encerradoInfo
                  ? 'Vaquinha Liquidada'
                  : 'Encerrar & Creditar Caixa'}
              </M3Button>
            )}
          </div>
        </div>

        {/* Banner de Encerramento */}
        {encerradoInfo && (
          <div
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
            className="my-4 p-3.5 rounded-2xl text-xs flex items-center gap-2.5"
          >
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Vaquinha encerrada na API:</strong> Taxa de arbitragem quitada. Excedente de{' '}
              <strong>R$ {encerradoInfo.saldoExcedente.toFixed(2)}</strong> creditado no Caixa
              Geral. Saldo acumulado do clube: <strong>R$ {encerradoInfo.saldoGeral.toFixed(2)}</strong>.
            </span>
          </div>
        )}

        {/* Métricas Financeiras */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
          <div
            style={{ backgroundColor: 'var(--md-sys-color-surface-container-low)' }}
            className="p-4 rounded-2xl"
          >
            <div
              className="text-[11px] font-medium uppercase tracking-wider mb-1"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Total Arrecadado
            </div>
            <div
              className="text-xl font-bold font-mono tabular-nums"
              style={{ color: 'var(--md-sys-color-primary)' }}
            >
              R$ {totalArrecadado.toFixed(2)}
            </div>
            <div
              className="text-[11px] mt-1"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              {pagosCount} de {coletasConfirmados.length} confirmados
            </div>
          </div>

          <div
            style={{ backgroundColor: 'var(--md-sys-color-surface-container-low)' }}
            className="p-4 rounded-2xl"
          >
            <div
              className="text-[11px] font-medium uppercase tracking-wider mb-1"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Pendente de Pagamento
            </div>
            <div
              className="text-xl font-bold font-mono tabular-nums"
              style={{ color: 'var(--md-sys-color-tertiary)' }}
            >
              R$ {totalPendente.toFixed(2)}
            </div>
            <div
              className="text-[11px] mt-1"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              {pendentesCount} atletas ainda não pagaram
            </div>
          </div>

          <div
            style={{ backgroundColor: 'var(--md-sys-color-surface-container-low)' }}
            className="p-4 rounded-2xl"
          >
            <div
              className="text-[11px] font-medium uppercase tracking-wider mb-1"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Meta Arbitragem (R$ 300,00)
            </div>
            <div className="text-xl font-bold font-mono tabular-nums">
              {percentualArrecadado.toFixed(0)}% Coberto
            </div>
            {/* M3 Linear Progress Indicator */}
            <div
              style={{ backgroundColor: 'var(--md-sys-color-surface-container-highest)' }}
              className="w-full h-1.5 rounded-full mt-2.5 overflow-hidden"
            >
              <div
                style={{
                  width: `${Math.min(percentualArrecadado, 100)}%`,
                  backgroundColor: 'var(--md-sys-color-primary)',
                }}
                className="h-full rounded-full transition-all duration-500"
              />
            </div>
          </div>
        </div>

        {/* Filtros M3 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mt-5 mb-3">
          <div
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            Checklist de Cobrança da Rodada
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <M3Chip selected={filter === 'todos'} onClick={() => setFilter('todos')}>
              Todos ({coletasConfirmados.length})
            </M3Chip>
            <M3Chip selected={filter === 'pendentes'} onClick={() => setFilter('pendentes')}>
              Pendentes ({pendentesCount})
            </M3Chip>
            <M3Chip selected={filter === 'pagos'} onClick={() => setFilter('pagos')}>
              Pagos ({pagosCount})
            </M3Chip>
          </div>
        </div>

        {/* Lista */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {filteredColetas.map((coleta) => {
            const atleta = presencas.find((p) => p.atleta_id === coleta.atleta_id)?.atleta;
            if (!atleta) return null;

            return (
              <div
                key={coleta.id}
                style={{
                  backgroundColor: coleta.pago
                    ? 'var(--md-sys-color-surface-container-low)'
                    : 'var(--md-sys-color-surface-container-high)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
                className="p-3 rounded-2xl border flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    style={{
                      backgroundColor: coleta.pago
                        ? 'var(--md-sys-color-primary-container)'
                        : 'var(--md-sys-color-tertiary-container)',
                      color: coleta.pago
                        ? 'var(--md-sys-color-on-primary-container)'
                        : 'var(--md-sys-color-on-tertiary-container)',
                    }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0"
                  >
                    {atleta.numero_camisa || '•'}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold flex items-center gap-1.5">
                      <span className="truncate">{atleta.apelido || atleta.nome}</span>
                      {atleta.tipo_vinculo === 'convidado' && (
                        <span
                          style={{
                            backgroundColor: 'var(--md-sys-color-secondary-container)',
                            color: 'var(--md-sys-color-on-secondary-container)',
                          }}
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0"
                        >
                          Convidado
                        </span>
                      )}
                    </div>
                    <div
                      className="text-xs truncate"
                      style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                    >
                      {atleta.posicao_principal} • Taxa: R$ {coleta.valor_pago.toFixed(2)}
                    </div>
                  </div>
                </div>

                <M3Button
                  variant={coleta.pago ? 'tonal' : 'filled'}
                  size="sm"
                  onClick={() => onTogglePago(coleta.atleta_id)}
                  className="touch-target shrink-0"
                  icon={
                    coleta.pago ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )
                  }
                  style={
                    !coleta.pago
                      ? {
                          backgroundColor: 'var(--md-sys-color-tertiary)',
                          color: 'var(--md-sys-color-on-tertiary)',
                        }
                      : undefined
                  }
                >
                  {coleta.pago ? 'Pago' : 'Cobrar'}
                </M3Button>
              </div>
            );
          })}
        </div>
      </M3Card>

      <M3Snackbar message={snackbarMsg} onClose={() => setSnackbarMsg(null)} />
    </>
  );
};
