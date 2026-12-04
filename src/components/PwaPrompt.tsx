import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, RefreshCw, X, WifiOff, CheckCircle2, Share } from 'lucide-react';
import { usePwa } from '../hooks/usePwa';
import { M3Button } from './ui/M3Button';

interface PwaPromptProps {
  pwaState: ReturnType<typeof usePwa>;
}

export const PwaPrompt: React.FC<PwaPromptProps> = ({ pwaState }) => {
  const {
    isOnline,
    isInstallable,
    isInstalled,
    isBannerDismissed,
    isIos,
    needRefresh,
    promptInstall,
    dismissBanner,
    reloadApp,
    closeUpdateToast,
  } = pwaState;

  const [showOnlineToast, setShowOnlineToast] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (wasOffline) {
      setShowOnlineToast(true);
      const timer = setTimeout(() => {
        setShowOnlineToast(false);
        setWasOffline(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline]);

  return (
    <>
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            key="offline-bar"
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            style={{
              backgroundColor: 'var(--md-sys-color-tertiary-container)',
              color: 'var(--md-sys-color-on-tertiary-container)',
              boxShadow: 'var(--md-sys-elevation-2)',
            }}
            className="fixed top-0 left-0 right-0 z-50 px-4 py-2 text-xs font-medium flex items-center justify-center gap-2"
          >
            <WifiOff className="w-4 h-4" />
            <span>Modo Offline ativado — Ações no vestiário e escalação preservadas localmente</span>
          </motion.div>
        )}

        {isOnline && showOnlineToast && (
          <motion.div
            key="online-bar"
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
              boxShadow: 'var(--md-sys-elevation-2)',
            }}
            className="fixed top-0 left-0 right-0 z-50 px-4 py-2 text-xs font-medium flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Conexão restabelecida! Sincronização normalizada</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {needRefresh && (
          <motion.div
            key="update-toast"
            initial={{ opacity: 0, y: 50, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.96 }}
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-high)',
              color: 'var(--md-sys-color-on-surface)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              boxShadow: 'var(--md-sys-elevation-3)',
            }}
            className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50 max-w-sm w-[calc(100%-2rem)] border rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
                className="p-2.5 rounded-xl shrink-0 mt-0.5"
              >
                <RefreshCw className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold font-m3-display">Nova versão disponível!</h4>
                <p
                  className="text-xs mt-1 leading-relaxed"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  Uma atualização do Na Prancheta está pronta para ser aplicada.
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <M3Button
                    size="sm"
                    variant="filled"
                    onClick={reloadApp}
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                    className="flex-1"
                  >
                    Atualizar Agora
                  </M3Button>
                  <M3Button size="sm" variant="text" onClick={closeUpdateToast}>
                    Mais tarde
                  </M3Button>
                </div>
              </div>
              <button
                type="button"
                onClick={closeUpdateToast}
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                className="m3-state-layer p-1.5 rounded-full cursor-pointer"
                aria-label="Fechar notificação"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isInstalled && isInstallable && !isBannerDismissed && (
          <motion.div
            key="install-banner"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-high)',
              color: 'var(--md-sys-color-on-surface)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              boxShadow: 'var(--md-sys-elevation-3)',
            }}
            className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40 border rounded-3xl p-4"
          >
            <div className="flex items-center gap-3">
              <div
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
                className="w-12 h-12 rounded-2xl border flex items-center justify-center p-2 shrink-0"
              >
                <img src="/icon.svg" alt="Na Prancheta Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold font-m3-display flex items-center gap-2">
                  Instale o Na Prancheta
                  <span
                    style={{
                      backgroundColor: 'var(--md-sys-color-secondary-container)',
                      color: 'var(--md-sys-color-on-secondary-container)',
                    }}
                    className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                  >
                    App
                  </span>
                </h4>
                <p
                  className="text-xs truncate mt-0.5"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  Acesse direto da tela inicial e use no campo sem internet.
                </p>
              </div>
              <button
                type="button"
                onClick={dismissBanner}
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                className="m3-state-layer p-1.5 rounded-full cursor-pointer"
                aria-label="Dispensar sugestão de instalação"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3.5 flex gap-2">
              <M3Button
                variant="filled"
                size="sm"
                onClick={promptInstall}
                icon={<Download className="w-4 h-4" />}
                className="flex-1"
              >
                Instalar no Dispositivo
              </M3Button>
              <M3Button variant="text" size="sm" onClick={dismissBanner}>
                Agora não
              </M3Button>
            </div>
          </motion.div>
        )}

        {!isInstalled && isIos && !isBannerDismissed && (
          <motion.div
            key="ios-install-banner"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-high)',
              color: 'var(--md-sys-color-on-surface)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              boxShadow: 'var(--md-sys-elevation-3)',
            }}
            className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40 border rounded-3xl p-4"
          >
            <div className="flex items-start gap-3">
              <div
                style={{ backgroundColor: 'var(--md-sys-color-primary-container)' }}
                className="w-10 h-10 rounded-xl flex items-center justify-center p-1.5 shrink-0"
              >
                <img src="/icon.svg" alt="Na Prancheta Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold font-m3-display">Instalar no iPhone / iPad</h4>
                <p
                  className="text-xs mt-1 leading-relaxed"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  Para instalar: toque no botão de compartilhar{' '}
                  <Share className="w-3.5 h-3.5 inline mx-0.5" style={{ color: 'var(--md-sys-color-primary)' }} />{' '}
                  do Safari e selecione <strong>Adicionar à Tela de Início</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={dismissBanner}
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                className="m3-state-layer p-1.5 rounded-full cursor-pointer"
                aria-label="Dispensar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
