import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  Bell, 
  FileText, 
  DollarSign, 
  ChevronDown, 
  Plus, 
  Sparkles,
  Barcode,
  Layers,
  LogOut,
  UserPlus
} from 'lucide-react';
import { useGestor } from '../context/GestorContext';
import { UserRole } from '../types/gestor';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onOpenAuditTrail: () => void;
  onOpenQuickAction: () => void;
  onNavigateToAlerts: () => void;
  onNavigateToIA: () => void;
  onOpenAuthorizationModal: () => void;
  activeModule: string;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAuditTrail,
  onOpenQuickAction,
  onNavigateToAlerts,
  onNavigateToIA,
  onOpenAuthorizationModal,
  activeModule,
}) => {
  const { currentUser, setCurrentUserRole, cashSession, alerts, auditLogs, logout, pendingUsersCount, companySettings } = useGestor();
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const criticalAlertsCount = alerts.filter(a => a.severity === 'critical' || a.severity === 'warning').length;

  const roleColors: Record<UserRole, { bg: string; text: string; label: string }> = {
    admin: { bg: 'bg-purple-950/70 border-purple-800/50', text: 'text-purple-300', label: 'Administrador' },
    manager: { bg: 'bg-blue-950/70 border-blue-800/50', text: 'text-blue-300', label: 'Gerente' },
    operator: { bg: 'bg-emerald-950/70 border-emerald-800/50', text: 'text-emerald-300', label: 'Operador / PDV' },
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md px-3 sm:px-6 py-2.5">
      <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
        
        {/* Brand & Cash Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            {companySettings?.logoUrl ? (
              <img
                src={companySettings.logoUrl}
                alt={companySettings.tradeName || 'Logo'}
                className="w-9 h-9 rounded-xl object-contain bg-slate-900 border border-slate-800 p-1 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-500 p-0.5 shadow-md shadow-emerald-900/30">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-white">
                  {companySettings?.tradeName ? companySettings.tradeName.split(' ')[0].toUpperCase() : 'GESTOR'}
                </span>
                <span className="text-xs font-black px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 tracking-wider">
                  {companySettings?.tradeName ? (companySettings.tradeName.split(' ')[1] || 'PRO').toUpperCase() : 'PRO'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block truncate max-w-[200px]">
                {companySettings?.corporateName || 'Gestão & Inteligência Integrada'}
              </p>
            </div>
          </div>

          {/* Cash Register Badge */}
          <div className="hidden lg:flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-800 bg-slate-900/80">
            {cashSession && cashSession.status === 'open' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-slate-300">Caixa Aberto:</span>
                <span className="font-bold text-emerald-400">
                  R$ {cashSession.systemTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                <span className="text-slate-400">Caixa Fechado</span>
              </>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* IA Lançamento Highlight Button */}
          <button
            onClick={onNavigateToIA}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer border ${
              activeModule === 'ia'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400 shadow-purple-900/40'
                : 'bg-slate-900 hover:bg-slate-800 text-purple-300 border-purple-800/50 hover:border-purple-600'
            }`}
            title="Lançamento Rápido com Inteligência Artificial"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span className="font-semibold">IA Lançamento</span>
            <span className="hidden sm:inline-block text-[10px] px-1 py-0.2 rounded bg-purple-500/30 text-purple-200">Novo</span>
          </button>

          {/* PWA Install Button */}
          <PWAInstallButton />

          {/* Quick Action (+) button */}
          <button
            onClick={onOpenQuickAction}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition active:scale-95 cursor-pointer"
            title="Ação Rápida: Nova Venda, Movimentação ou Pagamento"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Novo</span>
          </button>

          {/* Alerts Bell */}
          <button
            onClick={onNavigateToAlerts}
            className="relative p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
            title="Central de Alertas Operacionais"
          >
            <Bell className="w-4 h-4" />
            {criticalAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm">
                {criticalAlertsCount}
              </span>
            )}
          </button>

          {/* Audit Trail Button */}
          <button
            onClick={onOpenAuditTrail}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
            title="Trilha de Auditoria e Governança Imutável"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden lg:inline">Auditoria</span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">
              {auditLogs.length}
            </span>
          </button>

          {/* Pending Authorizations Button */}
          <button
            onClick={onOpenAuthorizationModal}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
              pendingUsersCount > 0
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 hover:bg-amber-500/30 animate-pulse'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
            title="Central de Autorizações de Acesso (Aprovar ou Negar)"
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${pendingUsersCount > 0 ? 'text-amber-400' : 'text-slate-400'}`} />
            <span className="hidden sm:inline">Aprovações</span>
            {pendingUsersCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                {pendingUsersCount}
              </span>
            )}
          </button>

          {/* User Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className={`flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl border text-xs font-medium transition cursor-pointer ${roleColors[currentUser.role].bg}`}
            >
              <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 font-bold text-xs overflow-hidden">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  currentUser.name.charAt(0)
                )}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold leading-tight text-white max-w-[90px] truncate">{currentUser.name}</p>
                <p className={`text-[10px] leading-none ${roleColors[currentUser.role].text}`}>
                  {roleColors[currentUser.role].label}
                </p>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
            </button>

            {showRoleMenu && (
              <div 
                className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900 border border-slate-800 p-2 shadow-2xl z-50 text-slate-200"
                onClick={() => setShowRoleMenu(false)}
              >
                <div className="px-2.5 py-2 border-b border-slate-800 mb-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Perfil Conectado</p>
                  <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                </div>

                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Ações de Conta & Governança
                </div>

                <button
                  onClick={onOpenAuthorizationModal}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs hover:bg-slate-800 transition cursor-pointer text-slate-200"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-400" />
                    <span>Gerenciar Autorizações</span>
                  </div>
                  {pendingUsersCount > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                      {pendingUsersCount}
                    </span>
                  )}
                </button>

                <div className="my-1 border-t border-slate-800" />

                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Alternar Perfil Demo
                </div>

                <button
                  onClick={() => setCurrentUserRole('admin')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer ${
                    currentUser.role === 'admin' ? 'bg-purple-950/80 text-purple-200 font-bold' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-semibold text-xs">Carlos Mendes</p>
                    <p className="text-[10px] text-purple-400">Administrador</p>
                  </div>
                  {currentUser.role === 'admin' && <UserCheck className="w-4 h-4 text-purple-400" />}
                </button>

                <button
                  onClick={() => setCurrentUserRole('manager')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer ${
                    currentUser.role === 'manager' ? 'bg-blue-950/80 text-blue-200 font-bold' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-semibold text-xs">Mariana Duarte</p>
                    <p className="text-[10px] text-blue-400">Gerente Financeiro</p>
                  </div>
                  {currentUser.role === 'manager' && <UserCheck className="w-4 h-4 text-blue-400" />}
                </button>

                <button
                  onClick={() => setCurrentUserRole('operator')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer ${
                    currentUser.role === 'operator' ? 'bg-emerald-950/80 text-emerald-200 font-bold' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-semibold text-xs">Lucas Ferreira</p>
                    <p className="text-[10px] text-emerald-400">Operador PDV</p>
                  </div>
                  {currentUser.role === 'operator' && <UserCheck className="w-4 h-4 text-emerald-400" />}
                </button>

                <div className="my-1 border-t border-slate-800" />

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition cursor-pointer font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair da Conta (Logout)</span>
                </button>

              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
