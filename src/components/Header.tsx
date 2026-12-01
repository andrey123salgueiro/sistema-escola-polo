import React from 'react';
import { AppTheme, User } from '../types';
import { Logo } from './Logo';
import { ThemeToggleButton } from './ThemeToggleButton';
import { PWAInstallButton } from './PWAInstallButton';
import {
  FileText,
  Users,
  HelpCircle,
  LogOut,
  Archive,
  Send,
  Edit3,
  TrendingUp,
  Layers,
  FileSpreadsheet,
  Eye,
  UserCog,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';

interface HeaderProps {
  currentUser: User;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onLogout: () => void;
  schoolLogoUrl?: string;
  onOpenProfile?: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  activeTab,
  onSelectTab,
  onLogout,
  schoolLogoUrl,
  onOpenProfile,
  theme,
  onToggleTheme,
}) => {
  const isDiretora = currentUser.role === 'diretora';
  const isFestive = theme !== 'padrao';

  const headerSurface =
    theme === 'natal'
      ? 'pt-6 bg-gradient-to-r from-[#0f2e22] via-[#173d2e] to-[#4a121b] border-b-2 border-amber-400/70 text-white'
      : theme === 'natal-noite'
      ? 'pt-6 bg-slate-950/95 border-b border-sky-400/25 text-white'
      : 'bg-white border-b border-slate-200/90';

  const navSurface =
    theme === 'natal'
      ? 'bg-black/25 border-white/15'
      : theme === 'natal-noite'
      ? 'bg-slate-900/90 border-slate-800'
      : 'bg-slate-100/90 border-slate-200/80';

  const getTabClasses = (isActive: boolean) => {
    if (theme === 'natal') {
      return isActive
        ? 'bg-red-700 text-white font-semibold shadow-xs border border-amber-300/50'
        : 'text-emerald-100/90 hover:text-white hover:bg-white/10';
    }
    if (theme === 'natal-noite') {
      return isActive
        ? 'bg-amber-500 text-slate-950 font-semibold shadow-xs'
        : 'text-slate-300 hover:text-white hover:bg-slate-800';
    }
    return isActive
      ? 'bg-slate-900 text-white font-semibold shadow-xs'
      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60';
  };

  return (
    <header className={`${headerSurface} sticky top-0 z-40 shadow-xs transition-colors`}>
      {/* Main Bar: Logo, Navigation Tabs, and User Action */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Custom High-End Logo */}
          <div className="flex items-center justify-between gap-2">
            <Logo
              size="md"
              variant={isFestive ? 'light' : 'dark'}
              schoolLogoUrl={schoolLogoUrl}
            />

            {/* Mobile Theme/Install/User/Logout Quick Action */}
            <div className="flex lg:hidden items-center gap-1.5">
              <PWAInstallButton theme={theme} variant="header-compact" />
              <ThemeToggleButton
                theme={theme}
                onToggleTheme={onToggleTheme}
                variant="header-compact"
              />
              {onOpenProfile && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  id={isDiretora ? 'btn-mobile-admin-profile' : 'btn-mobile-teacher-profile'}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer border ${
                    isFestive
                      ? 'text-white bg-white/10 hover:bg-white/20 border-white/20'
                      : 'text-slate-700 hover:text-amber-800 bg-slate-100 hover:bg-amber-50 border-slate-200'
                  }`}
                  title={
                    isDiretora
                      ? 'Editar meus dados e senha'
                      : 'Alterar meu e-mail (Gmail) e senha'
                  }
                >
                  <UserCog className="w-3.5 h-3.5" />
                  <span>Perfil</span>
                </button>
              )}
              <button
                onClick={onLogout}
                className={`p-1.5 rounded-lg transition-colors ${
                  isFestive
                    ? 'text-rose-200 hover:text-white hover:bg-rose-600/40'
                    : 'text-slate-500 hover:text-rose-600 hover:bg-slate-100'
                }`}
                title="Sair do sistema"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center: Navigation Tabs */}
          <nav
            aria-label="Navegação Principal"
            className={`flex items-center overflow-x-auto p-1 rounded-xl border gap-1 text-xs font-medium ${navSurface}`}
          >
            {isDiretora ? (
              <>
                <button
                  id="tab-diretora-archive"
                  onClick={() => onSelectTab('archive')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'archive'
                  )}`}
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Fichas Arquivadas</span>
                </button>

                <button
                  id="tab-diretora-performance"
                  onClick={() => onSelectTab('performance')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'performance'
                  )}`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Desempenho Geral</span>
                </button>

                <button
                  id="tab-diretora-panorama"
                  onClick={() => onSelectTab('panorama')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'panorama'
                  )}`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Panorama da Turma</span>
                </button>

                <button
                  id="tab-diretora-students"
                  onClick={() => onSelectTab('students')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'students'
                  )}`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Alunos e Turmas</span>
                </button>

                <button
                  id="tab-diretora-classes"
                  onClick={() => onSelectTab('classes')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'classes'
                  )}`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Turmas</span>
                </button>

                <button
                  id="tab-diretora-subjects"
                  onClick={() => onSelectTab('subjects')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'subjects'
                  )}`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Matérias</span>
                </button>

                <button
                  id="tab-diretora-release"
                  onClick={() => onSelectTab('release')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'release'
                  )}`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Liberar Fichas</span>
                </button>

                <button
                  id="tab-diretora-teachers"
                  onClick={() => onSelectTab('teachers')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'teachers'
                  )}`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Professores</span>
                </button>

                <button
                  id="tab-diretora-admin-team"
                  onClick={() => onSelectTab('admin-team')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'admin-team'
                  )}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Equipe Admin</span>
                </button>

                <button
                  id="tab-diretora-questions"
                  onClick={() => onSelectTab('questions')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'questions'
                  )}`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Perguntas</span>
                </button>
              </>
            ) : (
              <>
                {activeTab === 'new-form' && (
                  <button
                    id="tab-teacher-editing"
                    onClick={() => onSelectTab('new-form')}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 text-white font-semibold shadow-xs whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Preenchendo Ficha</span>
                  </button>
                )}

                <button
                  id="tab-teacher-my-reports"
                  onClick={() => onSelectTab('my-reports')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'my-reports'
                  )}`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Minhas Fichas</span>
                </button>

                <button
                  id="tab-teacher-panorama"
                  onClick={() => onSelectTab('panorama')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'panorama'
                  )}`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Panorama da Turma</span>
                </button>

                <button
                  id="tab-teacher-performance"
                  onClick={() => onSelectTab('performance')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${getTabClasses(
                    activeTab === 'performance'
                  )}`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Desempenho da Turma</span>
                </button>
              </>
            )}
          </nav>

          {/* Right: Install App, Theme Switcher, User Identity & Sign Out */}
          <div className="hidden lg:flex items-center gap-2">
            <PWAInstallButton theme={theme} variant="header" />
            <ThemeToggleButton
              theme={theme}
              onToggleTheme={onToggleTheme}
              variant="header"
            />

            {onOpenProfile ? (
              <button
                type="button"
                id={isDiretora ? 'btn-admin-profile' : 'btn-teacher-profile'}
                onClick={onOpenProfile}
                title={
                  isDiretora
                    ? 'Editar meu nome, usuário, e-mail e senha'
                    : 'Alterar meu e-mail (Gmail) e senha de acesso'
                }
                className={`group flex items-center gap-2.5 pl-3 pr-2.5 py-1.5 border-l rounded-r-xl transition-colors cursor-pointer text-left ${
                  isFestive
                    ? 'border-white/20 hover:bg-white/10'
                    : 'border-slate-200 hover:bg-amber-50/70'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs font-mono shadow-xs border ${
                    isFestive
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-amber-400 border-slate-800'
                  }`}
                >
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left text-xs leading-tight">
                  <p
                    className={`font-semibold truncate max-w-[140px] ${
                      isFestive
                        ? 'text-white group-hover:text-amber-200'
                        : 'text-slate-900 group-hover:text-amber-900'
                    }`}
                  >
                    {currentUser.name}
                  </p>
                  <p
                    className={`text-[11px] font-semibold flex items-center gap-1 truncate max-w-[160px] ${
                      isFestive ? 'text-amber-300' : 'text-amber-700'
                    }`}
                  >
                    <UserCog className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {isDiretora
                        ? currentUser.position
                          ? `${currentUser.position} · Perfil`
                          : 'Editar Perfil'
                        : 'E-mail / Senha'}
                    </span>
                  </p>
                </div>
              </button>
            ) : (
              <div
                className={`flex items-center gap-2.5 pl-3 border-l ${
                  isFestive ? 'border-white/20' : 'border-slate-200'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs font-mono shadow-xs border ${
                    isFestive
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-amber-400 border-slate-800'
                  }`}
                >
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left text-xs leading-tight">
                  <p
                    className={`font-semibold truncate max-w-[140px] ${
                      isFestive ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {currentUser.name}
                  </p>
                  <p
                    className={`text-[11px] font-medium truncate max-w-[160px] ${
                      isFestive ? 'text-amber-200/90' : 'text-slate-500'
                    }`}
                    title={
                      isDiretora
                        ? currentUser.position || 'Equipe Administrativa'
                        : currentUser.subject || 'Docente'
                    }
                  >
                    {isDiretora
                      ? currentUser.position || 'Equipe Administrativa'
                      : currentUser.subject || 'Docente'}
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={onLogout}
              id="btn-logout"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isFestive
                  ? 'text-white/90 hover:text-white bg-white/10 hover:bg-rose-600/70 border-white/20 hover:border-rose-400/60'
                  : 'text-slate-600 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 border-slate-200 hover:border-rose-200'
              }`}
              title="Sair do sistema"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
