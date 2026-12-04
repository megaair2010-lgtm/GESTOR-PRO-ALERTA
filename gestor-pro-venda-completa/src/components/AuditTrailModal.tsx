import React, { useState } from 'react';
import { X, Search, ShieldCheck, Download, Filter, User, Clock } from 'lucide-react';
import { useGestor } from '../context/GestorContext';
import { AuditLogEntry } from '../types/gestor';

interface AuditTrailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({ isOpen, onClose }) => {
  const { auditLogs } = useGestor();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  if (!isOpen) return null;

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.operatorName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'ALL' || log.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const exportAuditCSV = () => {
    const header = 'ID,Data/Hora,Operador,Perfil,Categoria,Acao,Detalhes,Dispositivo\n';
    const rows = filteredLogs.map(l => 
      `"${l.id}","${l.timestamp}","${l.operatorName}","${l.operatorRole}","${l.category}","${l.action}","${l.details.replace(/"/g, '""')}","${l.ipDevice}"`
    ).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `trilha_auditoria_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const categoryBadges: Record<string, string> = {
    FINANCEIRO: 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40',
    CAIXA: 'bg-sky-950/60 text-sky-400 border-sky-800/40',
    CREDITO: 'bg-amber-950/60 text-amber-400 border-amber-800/40',
    ESTOQUE: 'bg-orange-950/60 text-orange-400 border-orange-800/40',
    EQUIPE: 'bg-indigo-950/60 text-indigo-400 border-indigo-800/40',
    SEGURANCA: 'bg-rose-950/60 text-rose-400 border-rose-800/40',
    IA_LANCAMENTO: 'bg-purple-950/60 text-purple-400 border-purple-800/40',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl text-slate-100 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">Trilha de Auditoria & Governança</h2>
              <p className="text-xs text-slate-400">Registros imutáveis com carimbo de tempo, operador e conformidade</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportAuditCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-slate-800/60 bg-slate-950/50 flex flex-wrap gap-2 items-center justify-between">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por operador, ação ou detalhes..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
            {['ALL', 'IA_LANCAMENTO', 'CAIXA', 'FINANCEIRO', 'CREDITO', 'ESTOQUE', 'SEGURANCA'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white font-bold'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat === 'ALL' ? 'Todos' : cat.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Log Entries List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              Nenhum registro de auditoria encontrado para os critérios.
            </div>
          ) : (
            filteredLogs.map(log => (
              <div 
                key={log.id} 
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/70 hover:border-slate-700 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${categoryBadges[log.category] || 'bg-slate-800 text-slate-300'}`}>
                      {log.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-white tracking-wide">
                      {log.action}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {new Date(log.timestamp).toLocaleString('pt-BR')}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" />
                      <strong className="text-slate-300">{log.operatorName}</strong>
                      <span className="text-[10px] uppercase font-mono text-slate-400">({log.operatorRole})</span>
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {log.details}
                </p>

                {(log.previousValue || log.newValue) && (
                  <div className="mt-2 flex flex-wrap gap-4 text-[11px] font-mono bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    {log.previousValue && (
                      <span className="text-rose-400">
                        <strong>Anterior:</strong> {log.previousValue}
                      </span>
                    )}
                    {log.newValue && (
                      <span className="text-emerald-400">
                        <strong>Novo:</strong> {log.newValue}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>{filteredLogs.length} registro(s) exibido(s)</span>
          <span className="text-[11px] font-mono text-emerald-400">100% dos eventos assinados digitalmente</span>
        </div>

      </div>
    </div>
  );
};
