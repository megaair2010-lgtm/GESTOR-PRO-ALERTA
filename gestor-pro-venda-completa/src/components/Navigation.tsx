import React from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  ShieldAlert, 
  Trophy, 
  Wallet, 
  Bell, 
  ScanBarcode, 
  Target, 
  DatabaseBackup, 
  LockKeyhole,
  Plus,
  BarChart3,
  Users,
  Boxes,
  Calculator,
  Building2
} from 'lucide-react';
import { useGestor } from '../context/GestorContext';

export type ModuleKey = 
  | 'ia' 
  | 'dashboards'
  | 'clientes'
  | 'estoque'
  | 'calculadora'
  | 'previsao' 
  | 'credito' 
  | 'equipe' 
  | 'caixa' 
  | 'alertas' 
  | 'metas' 
  | 'configuracoes'
  | 'backup' 
  | 'integridade';

interface NavigationProps {
  activeModule: ModuleKey;
  onSelectModule: (module: ModuleKey) => void;
  onOpenQuickAction: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeModule,
  onSelectModule,
  onOpenQuickAction,
}) => {
  const { alerts } = useGestor();
  const alertCount = alerts.filter(a => a.severity === 'critical' || a.severity === 'warning').length;

  const modulesList: { key: ModuleKey; label: string; icon: React.FC<{ className?: string }>; highlight?: boolean; badge?: number }[] = [
    { key: 'ia', label: 'IA Lançamento', icon: Sparkles, highlight: true },
    { key: 'dashboards', label: 'Dashboards Analíticos', icon: BarChart3 },
    { key: 'clientes', label: 'Gestão de Clientes', icon: Users },
    { key: 'estoque', label: 'Produtos & Estoque', icon: Boxes },
    { key: 'calculadora', label: 'Calculadora Financeira', icon: Calculator },
    { key: 'previsao', label: 'Previsão Financeira', icon: TrendingUp },
    { key: 'credito', label: 'Histórico de Crédito', icon: ShieldAlert },
    { key: 'equipe', label: 'Desempenho da Equipe', icon: Trophy },
    { key: 'caixa', label: 'Fechamento de Caixa', icon: Wallet },
    { key: 'alertas', label: 'Central de Alertas', icon: Bell, badge: alertCount },
    { key: 'metas', label: 'Metas Comerciais', icon: Target },
    { key: 'configuracoes', label: 'Configurações da Empresa', icon: Building2 },
    { key: 'backup', label: 'Backup & Restauração', icon: DatabaseBackup },
    { key: 'integridade', label: 'Integridade & Auditoria', icon: LockKeyhole },
  ];

  return (
    <>
      {/* Desktop Navigation Sidebar (Large screens) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-800/80 bg-slate-950/70 p-3 shrink-0">
        <div className="mb-2 px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Módulos do Sistema
        </div>

        <nav className="flex-1 space-y-1">
          {modulesList.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.key;

            return (
              <button
                key={item.key}
                onClick={() => onSelectModule(item.key)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? item.highlight
                      ? 'bg-gradient-to-r from-purple-600/90 to-indigo-600/90 text-white shadow-md shadow-purple-950/50'
                      : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                    : item.highlight
                    ? 'text-purple-300 hover:bg-purple-950/30 hover:text-purple-200'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? (item.highlight ? 'text-white' : 'text-emerald-400') : item.highlight ? 'text-purple-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.highlight && !isActive && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                      IA
                    </span>
                  )}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Quick Launch Card */}
        <div className="mt-auto pt-4 border-t border-slate-800/80">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 text-center">
            <Sparkles className="w-6 h-6 text-purple-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-white mb-1">Entrada Inteligente</p>
            <p className="text-[11px] text-slate-400 mb-3">Lance vendas e estoque digitando em linguagem natural.</p>
            <button
              onClick={() => onSelectModule('ia')}
              className="w-full py-1.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              Testar IA Agora
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Scrollable Pills (Phone & Tablet) */}
      <div className="lg:hidden w-full overflow-x-auto no-scrollbar border-b border-slate-800/80 bg-slate-950/95 py-2 px-3 sticky top-[53px] z-30 flex items-center gap-1.5">
        {modulesList.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.key;

          return (
            <button
              key={item.key}
              onClick={() => onSelectModule(item.key)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                isActive
                  ? item.highlight
                    ? 'bg-purple-600 text-white font-bold shadow-sm'
                    : 'bg-emerald-600 text-white font-bold shadow-sm'
                  : item.highlight
                  ? 'bg-purple-950/40 text-purple-300 border border-purple-800/40'
                  : 'bg-slate-900 text-slate-300 border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 ml-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Mobile Bottom Fixed Bar (Thumb-friendly quick navigation) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/80 px-2 py-1.5 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => onSelectModule('ia')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg cursor-pointer ${
            activeModule === 'ia' ? 'text-purple-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px]">IA Lançar</span>
        </button>

        <button
          onClick={() => onSelectModule('caixa')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg cursor-pointer ${
            activeModule === 'caixa' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[10px]">Caixa</span>
        </button>

        {/* Central Floating Action Button */}
        <button
          onClick={onOpenQuickAction}
          className="relative -top-4 w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-sky-500 text-white flex items-center justify-center shadow-lg shadow-emerald-950/60 active:scale-95 transition cursor-pointer border-2 border-slate-950"
          title="Nova Ação Rápida"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </button>



        <button
          onClick={() => onSelectModule('alertas')}
          className={`relative flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg cursor-pointer ${
            activeModule === 'alertas' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Bell className="w-5 h-5" />
          <span className="text-[10px]">Alertas</span>
          {alertCount > 0 && (
            <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>
      </div>
    </>
  );
};
