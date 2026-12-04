import React, { useState } from 'react';
import { 
  Trophy, 
  Medal, 
  Target, 
  TrendingUp, 
  PhoneCall, 
  CheckSquare, 
  User, 
  Award, 
  DollarSign, 
  Flame,
  Filter
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import confetti from 'canvas-confetti';

export const DesempenhoEquipeView: React.FC = () => {
  const { employees } = useGestor();
  const [period, setPeriod] = useState<'this_month' | 'last_month'>('this_month');

  // Sort employees by ranking points
  const sortedEmployees = [...employees].sort((a, b) => b.points - a.points);

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const badgeColors = {
    Ouro: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    Prata: 'bg-slate-300/20 text-slate-200 border-slate-300/40',
    Bronze: 'bg-orange-700/20 text-orange-300 border-orange-700/40',
    Destaque: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    Iniciante: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Trophy className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Desempenho da Equipe & Ranking</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Métricas de vendas, recebimentos em caixa, cobranças efetuadas e metas individuais.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={triggerCelebration}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition active:scale-95 cursor-pointer shadow-md shadow-amber-950/40"
          >
            <Flame className="w-4 h-4 text-slate-950 fill-slate-950" />
            <span>Celebrar Metas</span>
          </button>
        </div>
      </div>

      {/* Podium Top 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sortedEmployees.slice(0, 3).map((emp, idx) => {
          const podiumPositions = [
            { pos: '1º Lugar', medal: '🥇', border: 'border-amber-500/60', bg: 'bg-gradient-to-b from-amber-950/30 to-slate-900', ring: 'ring-amber-500' },
            { pos: '2º Lugar', medal: '🥈', border: 'border-slate-400/50', bg: 'bg-gradient-to-b from-slate-800/40 to-slate-900', ring: 'ring-slate-400' },
            { pos: '3º Lugar', medal: '🥉', border: 'border-orange-600/50', bg: 'bg-gradient-to-b from-orange-950/30 to-slate-900', ring: 'ring-orange-600' },
          ][idx];

          const salesProgress = Math.round((emp.salesTotal / emp.salesTarget) * 100);

          return (
            <div
              key={emp.id}
              className={`p-5 rounded-2xl border ${podiumPositions.border} ${podiumPositions.bg} shadow-xl relative overflow-hidden flex flex-col justify-between`}
            >
              <div className="flex items-start justify-between">
                <span className="text-2xl">{podiumPositions.medal}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-900/90 text-white border border-slate-700">
                  {emp.points} Pontos
                </span>
              </div>

              <div className="flex items-center gap-3 my-3">
                <img
                  src={emp.avatar}
                  alt={emp.name}
                  className={`w-12 h-12 rounded-full object-cover border-2 ${podiumPositions.border}`}
                />
                <div>
                  <h3 className="font-bold text-sm text-white">{emp.name}</h3>
                  <p className="text-[11px] text-slate-400">{emp.role}</p>
                </div>
              </div>

              {/* Sales Target Progress */}
              <div className="space-y-1.5 mt-2 pt-3 border-t border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Meta de Vendas:</span>
                  <strong className="text-white font-mono">{salesProgress}%</strong>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    style={{ width: `${Math.min(100, salesProgress)}%` }}
                    className={`h-full rounded-full ${salesProgress >= 100 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>R$ {emp.salesTotal.toLocaleString('pt-BR')}</span>
                  <span>Alvo: R$ {emp.salesTarget.toLocaleString('pt-BR')}</span>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Comprehensive Ranking & Metrics Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Quadro Geral de Desempenho Mensal</h3>
            <p className="text-xs text-slate-400">Totalização de vendas, cobranças ativas e tarefas operacionais</p>
          </div>
          <span className="text-xs font-bold text-slate-400">Novembro / 2026</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
              <tr>
                <th className="p-3">Posição</th>
                <th className="p-3">Colaborador</th>
                <th className="p-3">Vendas Totais</th>
                <th className="p-3">Recebimentos Baixados</th>
                <th className="p-3">Cobranças Feitas</th>
                <th className="p-3">Tarefas Feitas</th>
                <th className="p-3">Pontuação</th>
                <th className="p-3">Distinção</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-slate-300">
              {sortedEmployees.map((emp, index) => (
                <tr key={emp.id} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-bold text-white">
                    #{index + 1}
                  </td>
                  <td className="p-3 font-sans">
                    <div className="flex items-center gap-2.5">
                      <img src={emp.avatar} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-700" />
                      <div>
                        <p className="font-bold text-white text-xs">{emp.name}</p>
                        <p className="text-[10px] text-slate-400">{emp.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-emerald-400 font-bold">
                    R$ {emp.salesTotal.toLocaleString('pt-BR')} <span className="text-[10px] text-slate-400 font-normal">({emp.salesCount} vendas)</span>
                  </td>
                  <td className="p-3 text-sky-400 font-bold">
                    R$ {emp.collectionsTotal.toLocaleString('pt-BR')} <span className="text-[10px] text-slate-400 font-normal">({emp.collectionsCount} baixas)</span>
                  </td>
                  <td className="p-3 text-amber-400 font-bold">
                    {emp.dunningAttemptsCount} contatos
                  </td>
                  <td className="p-3 text-slate-300">
                    {emp.tasksCompleted} / {emp.tasksCompleted + emp.tasksPending}
                  </td>
                  <td className="p-3 font-bold text-white">
                    {emp.points} pts
                  </td>
                  <td className="p-3 font-sans">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColors[emp.badge]}`}>
                      {emp.badge}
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
