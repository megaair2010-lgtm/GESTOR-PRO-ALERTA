import React, { useState } from 'react';
import { GestorProvider, useGestor } from './context/GestorContext';
import { Header } from './components/Header';
import { Navigation, ModuleKey } from './components/Navigation';
import { AuditTrailModal } from './components/AuditTrailModal';
import { QuickActionModal } from './components/QuickActionModal';
import { AccessAuthorizationModal } from './components/AccessAuthorizationModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LoginScreen } from './modules/Auth/LoginScreen';

import { IALancamentoView } from './modules/IALancamento/IALancamentoView';
import { DashboardsAnaliticosView } from './modules/DashboardsAnaliticos/DashboardsAnaliticosView';
import { GestaoClientesView } from './modules/GestaoClientes/GestaoClientesView';
import { GestaoEstoqueView } from './modules/GestaoEstoque/GestaoEstoqueView';
import { CalculadoraFinanceiraView } from './modules/CalculadoraFinanceira/CalculadoraFinanceiraView';
import { ConfiguracoesEmpresaView } from './modules/ConfiguracoesEmpresa/ConfiguracoesEmpresaView';
import { PrevisaoFinanceiraView } from './modules/PrevisaoFinanceira/PrevisaoFinanceiraView';
import { HistoricoCreditoView } from './modules/HistoricoCredito/HistoricoCreditoView';
import { DesempenhoEquipeView } from './modules/DesempenhoEquipe/DesempenhoEquipeView';
import { FechamentoCaixaView } from './modules/FechamentoCaixa/FechamentoCaixaView';
import { CentralAlertasView } from './modules/CentralAlertas/CentralAlertasView';
import { MetasComerciaisView } from './modules/MetasComerciais/MetasComerciaisView';
import { BackupRecuperacaoView } from './modules/BackupRecuperacao/BackupRecuperacaoView';
import { IntegridadeView } from './modules/Integridade/IntegridadeView';

import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';

const MainLayout: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboards');
  const [prefilledIAText, setPrefilledIAText] = useState<string>('');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const { toasts, removeToast, isAuthenticated } = useGestor();

  const toastIcons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
  };

  // If not authenticated, render LoginScreen with Access Request & Authorization Modal
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans">
        <LoginScreen onOpenAuthorizationModal={() => setIsAuthModalOpen(true)} />
        <AccessAuthorizationModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
        {/* Toast Notification Container */}
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/95 border border-slate-700/80 shadow-2xl backdrop-blur-md text-xs animate-in slide-in-from-right-4 transition"
            >
              {toastIcons[toast.type]}
              <div className="flex-1">
                <strong className="text-white block font-bold">{toast.title}</strong>
                <p className="text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-white p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <Header
        activeModule={activeModule}
        onOpenAuditTrail={() => setIsAuditModalOpen(true)}
        onOpenQuickAction={() => setIsQuickActionOpen(true)}
        onNavigateToAlerts={() => setActiveModule('alertas')}
        onNavigateToIA={() => setActiveModule('ia')}
        onOpenAuthorizationModal={() => setIsAuthModalOpen(true)}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex w-full max-w-[1800px] mx-auto pb-20 lg:pb-8">
        {/* Navigation Sidebar (Desktop) and Mobile Scroll Pills */}
        <Navigation
          activeModule={activeModule}
          onSelectModule={(mod) => setActiveModule(mod)}
          onOpenQuickAction={() => setIsQuickActionOpen(true)}
        />

        {/* Dynamic Viewport Container */}
        <main className="flex-1 p-3 sm:p-6 overflow-y-auto">
          {activeModule === 'ia' && <IALancamentoView initialText={prefilledIAText} />}
          {activeModule === 'dashboards' && <DashboardsAnaliticosView />}
          {activeModule === 'clientes' && <GestaoClientesView />}
          {activeModule === 'estoque' && <GestaoEstoqueView />}
          {activeModule === 'calculadora' && (
            <CalculadoraFinanceiraView
              onNavigateToIA={(txt) => {
                setPrefilledIAText(txt);
                setActiveModule('ia');
              }}
            />
          )}
          {activeModule === 'previsao' && <PrevisaoFinanceiraView />}
          {activeModule === 'credito' && <HistoricoCreditoView />}
          {activeModule === 'equipe' && <DesempenhoEquipeView />}
          {activeModule === 'caixa' && <FechamentoCaixaView />}
          {activeModule === 'alertas' && (
            <CentralAlertasView
              onNavigateToCredit={() => setActiveModule('clientes')}
              onNavigateToGoals={() => setActiveModule('metas')}
              onNavigateToStock={() => setActiveModule('estoque')}
            />
          )}
          {activeModule === 'metas' && <MetasComerciaisView />}
          {activeModule === 'configuracoes' && <ConfiguracoesEmpresaView />}
          {activeModule === 'backup' && <BackupRecuperacaoView />}
          {activeModule === 'integridade' && (
            <IntegridadeView onOpenAuditTrail={() => setIsAuditModalOpen(true)} />
          )}
        </main>
      </div>

      {/* Toast Notification Container */}
      <div className="fixed top-16 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/95 border border-slate-700/80 shadow-2xl backdrop-blur-md text-xs animate-in slide-in-from-right-4 transition"
          >
            {toastIcons[toast.type]}
            <div className="flex-1">
              <strong className="text-white block font-bold">{toast.title}</strong>
              <p className="text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Audit Trail Modal */}
      <AuditTrailModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
      />

      {/* Access Authorization Modal */}
      <AccessAuthorizationModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Quick Action Modal */}
      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        onNavigateToIA={() => setActiveModule('ia')}
      />

      {/* Offline Status PWA Indicator */}
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <GestorProvider>
      <MainLayout />
    </GestorProvider>
  );
}
