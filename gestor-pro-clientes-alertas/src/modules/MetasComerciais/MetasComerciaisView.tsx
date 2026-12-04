import React, { useState } from 'react';
import { 
  Target, 
  TrendingUp, 
  DollarSign, 
  ShieldCheck, 
  Percent, 
  RotateCcw, 
  Clock, 
  Sparkles, 
  Edit2, 
  Check, 
  Calendar 
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { CommercialGoal } from '../../types/gestor';
import confetti from 'canvas-confetti';

export const MetasComerciaisView: React.FC = () => {
  const { goals, updateGoalTarget, checkPermission, addToast } = useGestor();
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<number>(0);

  const startEdit = (goal: CommercialGoal) => {
    if (!checkPermission('manager', 'Alterar Metas Comerciais')) return;
    setEditingGoalId(goal.id);
    setEditValue(goal.targetValue);
  };

  const saveEdit = (goalId: string) => {
    updateGoalTarget(goalId, editValue);
    setEditingGoalId(null);
  };

  const celebrateGoal = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
    });
    addToast('success', 'Parabéns!', 'Metas no ritmo planejado para fechamento do mês!');
  };

  const statusBadges = {
    on_track: { text: 'No Ritmo Esperado', bg: 'bg-emerald-950/80 text-emerald-400 border-emerald-800' },
    at_risk: { text: 'Em Risco de Desvio', bg: 'bg-amber-950/80 text-amber-400 border-amber-800' },
    behind: { text: 'Abaixo da Meta', bg: 'bg-rose-950/80 text-rose-400 border-rose-800' },
    achieved: { text: 'Meta Superada! 🎯', bg: 'bg-purple-950/80 text-purple-300 border-purple-800' },
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Target className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Metas Comerciais & Gestão de Desempenho</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Faturamento, lucro líquido, recebimento, inadimplência e recuperação de capital com projeção de fechamento.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <Calendar className="w-4 h-4 text-sky-400" />
            <span>Novembro / 2026 • <strong>14 dias úteis restantes</strong></span>
          </div>
          <button
            onClick={celebrateGoal}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition active:scale-95 cursor-pointer shadow-md"
          >
            Ver Animação
          </button>
        </div>
      </div>

      {/* Main 5 Strategic Goals Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {goals.map((goal) => {
          const isPercentage = goal.unit === 'percentage';
          const isInverse = goal.type === 'delinquency_reduction'; // lower is better
          
          let progressPct = 0;
          if (isInverse) {
            // e.g. target 4.2%, current 5.8%
            progressPct = Math.round((goal.targetValue / goal.currentValue) * 100);
          } else {
            progressPct = Math.round((goal.currentValue / goal.targetValue) * 100);
          }

          const isEditing = editingGoalId === goal.id;
          const status = statusBadges[goal.status];

          return (
            <div 
              key={goal.id} 
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 relative overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{goal.title}</h3>
                  <button
                    onClick={() => startEdit(goal)}
                    className="text-slate-400 hover:text-white p-1 rounded-lg"
                    title="Ajustar alvo da meta"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Realizado Atual</span>
                    <p className="text-2xl font-black text-white font-mono">
                      {isPercentage ? `${goal.currentValue.toFixed(1)}%` : `R$ ${goal.currentValue.toLocaleString('pt-BR')}`}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Alvo da Meta</span>
                    {isEditing ? (
                      <div className="flex items-center gap-1 mt-0.5">
                        <input
                          type="number"
                          step={isPercentage ? "0.1" : "1000"}
                          value={editValue}
                          onChange={(e) => setEditValue(parseFloat(e.target.value) || 0)}
                          className="w-24 text-xs bg-slate-950 border border-emerald-500 rounded-lg p-1 text-white font-mono"
                        />
                        <button
                          onClick={() => saveEdit(goal.id)}
                          className="p-1 rounded bg-emerald-600 text-white"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-bold text-slate-300 font-mono">
                        {isPercentage ? `${goal.targetValue.toFixed(1)}%` : `R$ ${goal.targetValue.toLocaleString('pt-BR')}`}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Atingimento:</span>
                    <strong className="text-white font-mono">{progressPct}%</strong>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div 
                      style={{ width: `${Math.min(100, progressPct)}%` }}
                      className={`h-full rounded-full transition-all ${
                        progressPct >= 100 
                          ? 'bg-purple-500' 
                          : progressPct >= 80 
                          ? 'bg-emerald-500' 
                          : progressPct >= 50 
                          ? 'bg-amber-500' 
                          : 'bg-rose-500'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* End of Month Projection */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Projeção no Ritmo Atual:</span>
                  <strong className="text-slate-200 font-mono">
                    {isPercentage ? `${goal.projectionEndOfMonth.toFixed(1)}%` : `R$ ${goal.projectionEndOfMonth.toLocaleString('pt-BR')}`}
                  </strong>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${status.bg}`}>
                  {status.text}
                </span>
              </div>

            </div>
          );
        })}
      </div>

      {/* Strategic Guidance Box */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="max-w-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Diagnóstico de Desempenho do Mês
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            O faturamento e lucro líquido estão com ritmo 6% acima da meta planejada. O ponto de atenção principal está na inadimplência (5.8% vs alvo de 4.2%). Recomenda-se acionar a Central de Alertas para intensificar cobranças e promessas de pagamento.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 block">Índice Geral de Aderência</span>
          <strong className="text-2xl font-black text-emerald-400 font-mono">92.4%</strong>
        </div>
      </div>

    </div>
  );
};
