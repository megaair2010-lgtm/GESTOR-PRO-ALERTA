import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  AlertCircle, 
  Layers, 
  Sliders, 
  ShieldCheck, 
  Info, 
  ArrowUpRight, 
  ArrowDownRight,
  Sparkles
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { ForecastScenario } from '../../types/gestor';
import { generateCashProjection } from '../../utils/financialProjection';

export const PrevisaoFinanceiraView: React.FC = () => {
  const { liquidBalance, paymentRecords } = useGestor();
  const [horizonDays, setHorizonDays] = useState<30 | 60 | 90>(30);
  const [scenario, setScenario] = useState<ForecastScenario>('normal');
  const [safetyReserve, setSafetyReserve] = useState(25000); // R$ 25.000 de reserva

  // Calculate projected receivables schedule from pending payment records
  const expectedReceivables = useMemo(() => {
    return paymentRecords
      .filter(p => p.status === 'pending')
      .map(p => ({
        dueDate: p.dueDate,
        amount: p.amount,
        description: `Parcela #${p.installmentNumber}`,
      }));
  }, [paymentRecords]);

  // Projected operating costs & suppliers scheduled
  const scheduledExpenses = useMemo(() => {
    const today = new Date();
    const list = [];
    // Tax, payroll and recurring payments
    for (let m = 0; m < 3; m++) {
      const d1 = new Date(today.getFullYear(), today.getMonth() + m, 5).toISOString().split('T')[0];
      const d2 = new Date(today.getFullYear(), today.getMonth() + m, 20).toISOString().split('T')[0];
      list.push({ dueDate: d1, amount: 8400, description: 'Folha de Pagamento & Encargos' });
      list.push({ dueDate: d2, amount: 4600, description: 'DAS / Tributos Simples Nacional' });
    }
    return list;
  }, []);

  const projection = useMemo(() => {
    return generateCashProjection(
      {
        currentLiquidBalance: liquidBalance,
        fixedMonthlyExpenses: 18500, // aluguel, energia, internet, sistemas
        expectedReceivablesSchedule: expectedReceivables,
        scheduledExpenses,
        safetyReserveThreshold: safetyReserve,
      },
      horizonDays,
      scenario
    );
  }, [liquidBalance, expectedReceivables, scheduledExpenses, safetyReserve, horizonDays, scenario]);

  const scenarioMeta = {
    optimistic: {
      name: 'Otimista',
      desc: '+15% nas vendas/recebimentos e menor taxa de inadimplência (1%).',
      border: 'border-emerald-500/50',
      bg: 'bg-emerald-950/20',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    normal: {
      name: 'Normal / Realista',
      desc: 'Base histórica consolidada com inadimplência estimada de 5%.',
      border: 'border-sky-500/50',
      bg: 'bg-sky-950/20',
      badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    },
    conservative: {
      name: 'Conservador / Estresse',
      desc: '-20% nas entradas, 12% inadimplência preventiva e +10% em contingência.',
      border: 'border-amber-500/50',
      bg: 'bg-amber-950/20',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Integrity Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Previsão Financeira & Cenários</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Projeção inteligente de fluxo de caixa em 30, 60 e 90 dias com cálculo de capital para reinvestimento.
          </p>
        </div>

        {/* Anti-Confusion Integrity Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-800/60 text-amber-300 text-xs font-semibold shadow-sm">
          <Info className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Valores Projetados / Estimados — Não confundir com saldo contábil realizado</span>
        </div>
      </div>

      {/* Control Toolbar: Horizons & Scenario Selector */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap gap-4 items-center justify-between shadow-lg">
        
        {/* Horizon selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            Horizonte:
          </span>
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            {([30, 60, 90] as const).map(days => (
              <button
                key={days}
                onClick={() => setHorizonDays(days)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  horizonDays === days
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {days} dias
              </button>
            ))}
          </div>
        </div>

        {/* Scenario selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5" />
            Cenário:
          </span>
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['optimistic', 'normal', 'conservative'] as const).map(sc => (
              <button
                key={sc}
                onClick={() => setScenario(sc)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  scenario === sc
                    ? sc === 'optimistic' 
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : sc === 'normal' 
                      ? 'bg-sky-600 text-white shadow-sm' 
                      : 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {sc === 'optimistic' ? 'Otimista (+15%)' : sc === 'normal' ? 'Normal' : 'Conservador (-20%)'}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* KPI Projection Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Recebimentos Projetados */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Recebimentos Projetados</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
            R$ {projection.summary.totalReceivablesProjected.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-400">
            Ajustado para {horizonDays} dias com {scenarioMeta[scenario].name.toLowerCase()}
          </p>
        </div>

        {/* Card 2: Despesas Previstas */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Despesas Previstas</span>
            <ArrowDownRight className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-400 font-mono">
            R$ {projection.summary.totalExpensesProjected.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-400">
            Custos fixos, folha, DAS e contas a pagar
          </p>
        </div>

        {/* Card 3: Saldo Final Projetado */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Saldo Final em {horizonDays} dias</span>
            <DollarSign className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-white font-mono">
            R$ {projection.summary.projectedEndingBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-400">
            Saldo inicial realizado: R$ {liquidBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Card 4: Capital para Reinvestimento */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-800/40 space-y-1 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span className="font-bold">Livre p/ Reinvestimento</span>
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono">
            R$ {projection.summary.capitalAvailableForReinvestment.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-emerald-400/80">
            Excedente após reserva mínima de R$ {safetyReserve.toLocaleString('pt-BR')}
          </p>
        </div>

      </div>

      {/* Visual Chart Bars (Cash Flow Evolution over days) */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Trajetória do Saldo Projetado ({horizonDays} dias)</h3>
            <p className="text-xs text-slate-400">Simulação no cenário: <strong className="text-sky-300">{scenarioMeta[scenario].name}</strong></p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Recebimentos
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Despesas
            </span>
            <span className="flex items-center gap-1.5 text-sky-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> Saldo Acumulado
            </span>
          </div>
        </div>

        {/* Visual Spark Bars (sampled every 3 to 5 days) */}
        <div className="h-44 flex items-end gap-1.5 sm:gap-2 pt-6 px-2 overflow-x-auto no-scrollbar">
          {projection.days
            .filter((_, idx) => horizonDays === 30 || idx % 2 === 0)
            .map((day, idx) => {
              const maxVal = Math.max(...projection.days.map(d => d.accumulatedBalance));
              const heightPct = Math.max(15, Math.min(100, Math.round((day.accumulatedBalance / maxVal) * 100)));

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 min-w-[28px] group relative">
                  {/* Tooltip */}
                  <div className="absolute -top-14 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                    <div className="bg-slate-950 border border-slate-700 text-slate-100 text-[10px] p-1.5 rounded-lg shadow-xl whitespace-nowrap font-mono">
                      <p className="font-bold text-sky-300">{day.date}</p>
                      <p>Saldo: R$ {day.accumulatedBalance.toLocaleString('pt-BR')}</p>
                      <p className="text-emerald-400">Livre: R$ {day.availableForReinvestment.toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="w-2 h-2 bg-slate-950 rotate-45 border-r border-b border-slate-700 -mt-1" />
                  </div>

                  <div 
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-lg transition-all group-hover:brightness-125 ${
                      day.availableForReinvestment > 0 
                        ? 'bg-gradient-to-t from-sky-600 to-emerald-500' 
                        : 'bg-gradient-to-t from-slate-700 to-sky-600'
                    }`}
                  />
                  <span className="text-[9px] text-slate-400 font-mono rotate-45 sm:rotate-0 mt-1">
                    {day.dayLabel.split(' ')[0]}
                  </span>
                </div>
              );
            })}
        </div>
      </div>

      {/* Projection Detailed Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Cronograma Analítico Dia a Dia</h3>
            <p className="text-xs text-slate-400">Conferência com taxa de confiança e valores líquidos projetados</p>
          </div>
          <span className="text-xs text-slate-400 font-mono">Exibindo {projection.days.length} dias</span>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] font-bold tracking-wider sticky top-0 backdrop-blur-xs">
              <tr>
                <th className="p-3">Data</th>
                <th className="p-3">Recebimentos Estimados</th>
                <th className="p-3">Despesas Previstas</th>
                <th className="p-3">Resultado do Dia</th>
                <th className="p-3">Saldo Acumulado</th>
                <th className="p-3">Livre Reinvestimento</th>
                <th className="p-3">Confiança</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-slate-300">
              {projection.days.slice(0, 30).map((d, i) => (
                <tr key={i} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-bold text-white whitespace-nowrap">
                    {d.dayLabel} ({d.date.slice(5)})
                  </td>
                  <td className="p-3 text-emerald-400">
                    + R$ {d.receivablesAdjusted.toLocaleString('pt-BR')}
                  </td>
                  <td className="p-3 text-rose-400">
                    - R$ {d.expensesAdjusted.toLocaleString('pt-BR')}
                  </td>
                  <td className={`p-3 font-bold ${d.dailyNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {d.dailyNet >= 0 ? '+' : ''} R$ {d.dailyNet.toLocaleString('pt-BR')}
                  </td>
                  <td className="p-3 text-white font-bold">
                    R$ {d.accumulatedBalance.toLocaleString('pt-BR')}
                  </td>
                  <td className="p-3 text-emerald-300">
                    R$ {d.availableForReinvestment.toLocaleString('pt-BR')}
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      {d.confidenceScore}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
