import React from 'react';
import { AppTheme } from '../types';
import { Sparkles, Moon, Sun } from 'lucide-react';

interface ThemeToggleButtonProps {
  theme: AppTheme;
  onToggleTheme: () => void;
  variant?: 'header' | 'header-compact' | 'floating';
}

const THEME_META: Record<
  AppTheme,
  {
    label: string;
    shortLabel: string;
    nextHint: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  natal: {
    label: 'Tema: Natal',
    shortLabel: 'Natal',
    nextHint: 'Alternar para Noite de Natal',
    Icon: Sparkles,
  },
  'natal-noite': {
    label: 'Tema: Noite de Natal',
    shortLabel: 'Noite',
    nextHint: 'Alternar para Tema Padrão',
    Icon: Moon,
  },
  padrao: {
    label: 'Tema: Padrão',
    shortLabel: 'Padrão',
    nextHint: 'Alternar para Clima de Natal',
    Icon: Sun,
  },
};

export const ThemeToggleButton: React.FC<ThemeToggleButtonProps> = ({
  theme,
  onToggleTheme,
  variant = 'header',
}) => {
  const { label, shortLabel, nextHint, Icon } = THEME_META[theme];

  if (variant === 'floating') {
    const floatingClasses =
      theme === 'padrao'
        ? 'bg-slate-800/90 hover:bg-slate-700 text-amber-300 border-slate-700'
        : theme === 'natal-noite'
        ? 'bg-slate-900/90 hover:bg-slate-800 text-sky-200 border-sky-400/35'
        : 'bg-emerald-950/90 hover:bg-emerald-900 text-amber-200 border-amber-400/40';

    return (
      <button
        type="button"
        id="btn-theme-toggle-login"
        onClick={onToggleTheme}
        title={`${label} — ${nextHint}`}
        aria-label={`${label}. ${nextHint}`}
        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold shadow-lg backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${floatingClasses}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === 'header-compact') {
    const compactClasses =
      theme === 'padrao'
        ? 'text-slate-700 bg-slate-100 hover:bg-amber-50 border-slate-200'
        : 'text-amber-100 bg-white/10 hover:bg-white/20 border-white/20';

    return (
      <button
        type="button"
        id="btn-theme-toggle-mobile"
        onClick={onToggleTheme}
        title={`${label} — ${nextHint}`}
        aria-label={`${label}. ${nextHint}`}
        className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${compactClasses}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{shortLabel}</span>
      </button>
    );
  }

  const headerClasses =
    theme === 'padrao'
      ? 'text-slate-700 hover:text-amber-900 bg-slate-100 hover:bg-amber-50 border-slate-200'
      : theme === 'natal-noite'
      ? 'text-sky-100 hover:text-white bg-slate-800/90 hover:bg-slate-700 border-sky-400/30'
      : 'text-amber-100 hover:text-white bg-emerald-900/70 hover:bg-red-800/80 border-amber-400/40';

  return (
    <button
      type="button"
      id="btn-theme-toggle"
      onClick={onToggleTheme}
      title={`${label} — ${nextHint}`}
      aria-label={`${label}. ${nextHint}`}
      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${headerClasses}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
};
