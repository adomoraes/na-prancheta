import React, { useState, useEffect } from 'react';
import { PatrimonioItem, Evento } from '../types';
import { Package, CheckCircle2, ShieldCheck, Loader2, Lock, Unlock } from 'lucide-react';
import { M3Card } from './ui/M3Card';
import { M3Button } from './ui/M3Button';

interface AlmoxarifadoViewProps {
  itens: PatrimonioItem[];
  evento: Evento;
  conferenciaInicial?: any;
  onFecharMalas?: (payload: {
    camisas_recolhidas: number;
    todas_camisas_desviradas: boolean;
    bolas_recolhidas: number;
    kit_cones_recolhido: boolean;
    mala_trancada_no_carro: boolean;
  }) => Promise<any>;
}

export const AlmoxarifadoView: React.FC<AlmoxarifadoViewProps> = ({
  itens,
  conferenciaInicial,
  onFecharMalas,
}) => {
  const [malaConferida, setMalaConferida] = useState(
    !!conferenciaInicial?.mala_trancada_no_carro
  );
  const [uniformesLadoCorreto, setUniformesLadoCorreto] = useState(
    !!conferenciaInicial?.todas_camisas_desviradas
  );
  const [bolasRecolhidas, setBolasRecolhidas] = useState(
    (conferenciaInicial?.bolas_recolhidas || 0) >= 6
  );
  const [isSaving, setIsSaving] = useState(false);
  const [resenhaLiberadaApi, setResenhaLiberadaApi] = useState(
    !!conferenciaInicial?.resenha_liberada
  );

  useEffect(() => {
    if (conferenciaInicial) {
      setMalaConferida(!!conferenciaInicial.mala_trancada_no_carro);
      setUniformesLadoCorreto(!!conferenciaInicial.todas_camisas_desviradas);
      setBolasRecolhidas((conferenciaInicial.bolas_recolhidas || 0) >= 6);
      setResenhaLiberadaApi(!!conferenciaInicial.resenha_liberada);
    }
  }, [conferenciaInicial]);

  const tudoConferido =
    (malaConferida && uniformesLadoCorreto && bolasRecolhidas) || resenhaLiberadaApi;

  const handleSalvarConferencia = async () => {
    if (!onFecharMalas) return;
    try {
      setIsSaving(true);
      const res = await onFecharMalas({
        camisas_recolhidas: uniformesLadoCorreto ? 22 : 0,
        todas_camisas_desviradas: uniformesLadoCorreto,
        bolas_recolhidas: bolasRecolhidas ? 6 : 0,
        kit_cones_recolhido: true,
        mala_trancada_no_carro: malaConferida,
      });
      if (res?.resenha_liberada) {
        setResenhaLiberadaApi(true);
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao registrar fechamento na API');
    } finally {
      setIsSaving(false);
    }
  };

  const custodianteNome = conferenciaInicial?.custodiante?.name || 'Carlos Eduardo (Kadu)';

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
            <Package className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold font-m3-display tracking-tight">
              Almoxarifado & Custódia de Malas
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Inventário de patrimônio, malas de uniformes e checklist de fechamento pós-jogo
            </p>
          </div>
        </div>

        <span
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-high)',
            color: 'var(--md-sys-color-on-surface-variant)',
          }}
          className="text-xs px-3 py-1.5 rounded-full font-medium self-start sm:self-auto"
        >
          Custódia: {custodianteNome}
        </span>
      </div>

      {/* Regra de Ouro do Vestiário */}
      <div
        style={{
          backgroundColor: 'var(--md-sys-color-secondary-container)',
          color: 'var(--md-sys-color-on-secondary-container)',
        }}
        className="my-4 rounded-2xl p-3.5 text-xs leading-relaxed"
      >
        <div className="font-bold uppercase tracking-wide mb-1 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>Regra de Fechamento de Malas (Trava da Resenha):</span>
        </div>
        A resenha social e o consumo de bebidas só estão liberados para o elenco após o fechamento,
        conferência e contagem das 22 camisas da mala oficial, dobradas do lado correto para lavagem.
      </div>

      {/* Checklist Pós-Jogo */}
      <div
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
        className="p-4 rounded-2xl border mb-5"
      >
        <div className="text-xs font-bold uppercase tracking-wider mb-3">
          Checklist de Devolução Pós-Jogo
        </div>

        <div className="space-y-2.5">
          {[
            {
              checked: uniformesLadoCorreto,
              onChange: setUniformesLadoCorreto,
              text: (
                <>
                  Todas as 22 camisas depositadas <strong>do lado correto</strong> na mala de lavagem (não do avesso)
                </>
              ),
            },
            {
              checked: bolasRecolhidas,
              onChange: setBolasRecolhidas,
              text: 'Bolsão de 6 bolas oficiais recolhido e conferido no gramado',
            },
            {
              checked: malaConferida,
              onChange: setMalaConferida,
              text: 'Mala 1 fechada pelo responsável e guardada no veículo oficial de transporte',
            },
          ].map((item, idx) => (
            <label
              key={idx}
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-high)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
              className="m3-state-layer flex items-center gap-3 p-3 rounded-xl border cursor-pointer"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.onChange(e.target.checked)}
                style={{ accentColor: 'var(--md-sys-color-primary)' }}
                className="w-4 h-4 rounded cursor-pointer"
              />
              <span className="text-xs leading-snug">{item.text}</span>
            </label>
          ))}
        </div>

        <div
          className="mt-4 pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="text-xs flex items-center gap-2 flex-wrap">
            <span style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Status da Resenha:
            </span>
            {resenhaLiberadaApi ? (
              <span
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
                className="font-semibold px-3 py-1 rounded-full flex items-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5" />
                LIBERADA (Confirmada na API)
              </span>
            ) : tudoConferido ? (
              <span
                style={{
                  backgroundColor: 'var(--md-sys-color-secondary-container)',
                  color: 'var(--md-sys-color-on-secondary-container)',
                }}
                className="font-semibold px-3 py-1 rounded-full flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Checklist pronto (clique em Registrar)
              </span>
            ) : (
              <span
                style={{
                  backgroundColor: 'var(--md-sys-color-tertiary-container)',
                  color: 'var(--md-sys-color-on-tertiary-container)',
                }}
                className="font-semibold px-3 py-1 rounded-full flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                BLOQUEADA (Aguardando malas)
              </span>
            )}
          </div>

          {onFecharMalas && (
            <M3Button
              variant="filled"
              size="sm"
              onClick={handleSalvarConferencia}
              disabled={isSaving || !malaConferida || !uniformesLadoCorreto || !bolasRecolhidas}
              icon={
                isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : resenhaLiberadaApi ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )
              }
            >
              {isSaving
                ? 'Sincronizando...'
                : resenhaLiberadaApi
                ? 'Fechamento Confirmado na API'
                : 'Registrar Fechamento Oficial (API)'}
            </M3Button>
          )}
        </div>
      </div>

      {/* Inventário */}
      <div
        className="text-xs font-bold uppercase tracking-wider mb-2.5"
        style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
      >
        Inventário de Patrimônio Ativo
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {itens.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
            className="p-3.5 rounded-2xl border"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold truncate">{item.nome}</span>
              <span
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0"
              >
                {item.quantidade_disponivel}/{item.quantidade_total} disp.
              </span>
            </div>
            <p
              className="text-[11px] leading-snug"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              {item.observacoes}
            </p>
          </div>
        ))}
      </div>
    </M3Card>
  );
};
