import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { AppTheme } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  theme?: AppTheme;
  variant?: 'header' | 'header-compact' | 'floating';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  theme = 'padrao',
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const getButtonStyle = () => {
    if (variant === 'floating') {
      if (theme === 'padrao') {
        return 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-400 shadow-lg';
      }
      if (theme === 'natal-noite') {
        return 'bg-sky-500/90 hover:bg-sky-400 text-slate-950 border-sky-300/60 shadow-lg';
      }
      return 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300 shadow-lg';
    }

    if (variant === 'header-compact') {
      return theme === 'padrao'
        ? 'text-amber-900 bg-amber-100 hover:bg-amber-200 border-amber-300'
        : 'text-slate-950 bg-amber-400 hover:bg-amber-300 border-amber-300';
    }

    return theme === 'padrao'
      ? 'text-amber-900 bg-amber-100 hover:bg-amber-200 border-amber-300'
      : 'text-slate-950 bg-amber-400 hover:bg-amber-300 border-amber-300';
  };

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Instalar Pré-Conselho Digital como aplicativo"
        className={`flex items-center gap-1.5 font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden ${
          variant === 'floating'
            ? 'px-3.5 py-2 rounded-xl text-xs backdrop-blur-sm'
            : variant === 'header-compact'
            ? 'px-2.5 py-1.5 rounded-lg text-xs'
            : 'px-3 py-1.5 rounded-lg text-xs'
        } ${getButtonStyle()}`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{variant === 'header-compact' ? 'App' : 'Instalar App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Como instalar no iPhone ou iPad"
          className={`flex items-center gap-1.5 font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden ${
            variant === 'floating'
              ? 'px-3.5 py-2 rounded-xl text-xs backdrop-blur-sm'
              : variant === 'header-compact'
              ? 'px-2.5 py-1.5 rounded-lg text-xs'
              : 'px-3 py-1.5 rounded-lg text-xs'
          } ${getButtonStyle()}`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{variant === 'header-compact' ? 'App' : 'Instalar App'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 text-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/pwa-192x192.png"
                    alt="Logo Colégio Estadual Unidade Polo"
                    className="w-10 h-10 rounded-xl border border-slate-200 object-contain bg-white p-0.5"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Instalar no iPhone / iPad
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Pré-Conselho Escolar Digital
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <p className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">1.</span>
                  <span>
                    Toque no botão <strong>Compartilhar</strong>{' '}
                    <Share className="w-3.5 h-3.5 inline text-blue-600 mx-0.5" /> na barra do Safari.
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">2.</span>
                  <span>
                    Role para baixo e toque em{' '}
                    <strong>Adicionar à Tela de Início</strong>.
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
