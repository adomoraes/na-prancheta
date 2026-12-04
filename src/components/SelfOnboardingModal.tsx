import React, { useState } from 'react';
import { Atleta, TipoVinculo } from '../types';
import { X, UserPlus, Check, Shield, Users } from 'lucide-react';
import { M3Button } from './ui/M3Button';
import { M3Chip } from './ui/M3Chip';
import { M3SegmentedButton } from './ui/M3SegmentedButton';

interface SelfOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAtleta: (novoAtleta: Atleta) => void;
}

const POSICOES = [
  { label: 'Goleiro', code: 'GOL' },
  { label: 'Zagueiro', code: 'ZAG' },
  { label: 'Lateral Direito', code: 'LD' },
  { label: 'Lateral Esquerdo', code: 'LE' },
  { label: 'Volante', code: 'VOL' },
  { label: 'Meio-Campo', code: 'MEI' },
  { label: 'Ponta Direita', code: 'PD' },
  { label: 'Ponta Esquerda', code: 'PE' },
  { label: 'Centroavante', code: 'ATA' },
];

export const SelfOnboardingModal: React.FC<SelfOnboardingModalProps> = ({
  isOpen,
  onClose,
  onAddAtleta,
}) => {
  const [nome, setNome] = useState('');
  const [apelido, setApelido] = useState('');
  const [telefone, setTelefone] = useState('');
  const [posicaoPrincipal, setPosicaoPrincipal] = useState('MEI');
  const [posicaoSecundaria, setPosicaoSecundaria] = useState('VOL');
  const [numeroCamisa, setNumeroCamisa] = useState<number | ''>('');
  const [tamanhoCamisa, setTamanhoCamisa] = useState('G');
  const [tamanhoCalcao, setTamanhoCalcao] = useState('G');
  const [numeroCalcado, setNumeroCalcado] = useState<number | ''>(41);
  const [tipoVinculo, setTipoVinculo] = useState<TipoVinculo>('mensalista');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      alert('Informe ao menos o nome do atleta.');
      return;
    }

    const novo: Atleta = {
      id: `atl-${Date.now()}`,
      nome: nome.trim(),
      apelido: apelido.trim() || undefined,
      telefone: telefone.trim() || undefined,
      posicao_principal: posicaoPrincipal,
      posicao_secundaria: posicaoSecundaria || undefined,
      numero_camisa: numeroCamisa !== '' ? Number(numeroCamisa) : undefined,
      tipo_vinculo: tipoVinculo,
      nivel_acesso: 'atleta',
      tamanho_camisa: tamanhoCamisa,
      tamanho_calcao: tamanhoCalcao,
      numero_calcado: numeroCalcado !== '' ? Number(numeroCalcado) : undefined,
      ativo: true,
      criado_em: new Date().toISOString(),
      chegou_vestiario: true,
      chegou_em: 'T-50 min (No Horário)',
    };

    onAddAtleta(novo);
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
    color: 'var(--md-sys-color-on-surface)',
    borderColor: 'var(--md-sys-color-outline)',
  };

  return (
    <div
      style={{ backgroundColor: 'color-mix(in srgb, var(--md-sys-color-scrim) 55%, transparent)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
    >
      <div
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-high)',
          color: 'var(--md-sys-color-on-surface)',
          boxShadow: 'var(--md-sys-elevation-3)',
        }}
        className="w-full max-w-lg rounded-[28px] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header M3 Dialog */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center"
            >
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base font-m3-display">Self-Onboarding do Atleta</h3>
              <p
                className="text-xs"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Cadastro rápido para novos membros do elenco
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            className="m3-state-layer p-2 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Nome Completo *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: João Silva"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Apelido de Vestiário
              </label>
              <input
                type="text"
                placeholder="Ex: Canhão, Russo, Japa"
                value={apelido}
                onChange={(e) => setApelido(e.target.value)}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                WhatsApp (com DDD)
              </label>
              <input
                type="tel"
                placeholder="(11) 98765-4321"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Nº de Camisa Preferido
              </label>
              <input
                type="number"
                min="1"
                max="99"
                placeholder="Ex: 10"
                value={numeroCamisa}
                onChange={(e) => setNumeroCamisa(e.target.value ? Number(e.target.value) : '')}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Posição Principal *
              </label>
              <select
                value={posicaoPrincipal}
                onChange={(e) => setPosicaoPrincipal(e.target.value)}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              >
                {POSICOES.map((pos) => (
                  <option key={pos.code} value={pos.code}>
                    {pos.label} ({pos.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Posição Secundária
              </label>
              <select
                value={posicaoSecundaria}
                onChange={(e) => setPosicaoSecundaria(e.target.value)}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              >
                <option value="">Nenhuma</option>
                {POSICOES.map((pos) => (
                  <option key={pos.code} value={pos.code}>
                    {pos.label} ({pos.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tamanhos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Camisa
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['P', 'M', 'G', 'GG'].map((tam) => (
                  <M3Chip
                    key={tam}
                    selected={tamanhoCamisa === tam}
                    onClick={() => setTamanhoCamisa(tam)}
                  >
                    {tam}
                  </M3Chip>
                ))}
              </div>
            </div>

            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Calção
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['P', 'M', 'G', 'GG'].map((tam) => (
                  <M3Chip
                    key={tam}
                    selected={tamanhoCalcao === tam}
                    onClick={() => setTamanhoCalcao(tam)}
                  >
                    {tam}
                  </M3Chip>
                ))}
              </div>
            </div>

            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Calçado (25–50)
              </label>
              <input
                type="number"
                min="25"
                max="50"
                value={numeroCalcado}
                onChange={(e) => setNumeroCalcado(e.target.value ? Number(e.target.value) : '')}
                style={inputStyle}
                className="w-full border rounded-xl px-3.5 py-2 text-sm focus:outline-none"
              />
            </div>
          </div>

          {/* Vínculo */}
          <div>
            <label
              className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              Vínculo no Elenco
            </label>
            <M3SegmentedButton<TipoVinculo>
              className="w-full"
              value={tipoVinculo}
              onChange={setTipoVinculo}
              options={[
                { value: 'mensalista', label: 'Mensalista', icon: <Shield className="w-3.5 h-3.5" /> },
                { value: 'convidado', label: 'Convidado', icon: <Users className="w-3.5 h-3.5" /> },
              ]}
            />
          </div>

          <div
            className="pt-3 flex items-center justify-end gap-2 border-t"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            <M3Button type="button" variant="text" onClick={onClose}>
              Cancelar
            </M3Button>
            <M3Button type="submit" variant="filled" icon={<Check className="w-4 h-4" />}>
              Confirmar Cadastro
            </M3Button>
          </div>
        </form>
      </div>
    </div>
  );
};
