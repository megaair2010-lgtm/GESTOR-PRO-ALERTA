import React, { useState } from 'react';
import { 
  Wallet, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  FileText, 
  Plus, 
  RotateCcw,
  ShieldCheck,
  Printer
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { PaymentBreakdown, PaymentMethod } from '../../types/gestor';
import { playCashRegisterSound, playSuccessChime, playErrorAlert } from '../../utils/audio';

export const FechamentoCaixaView: React.FC = () => {
  const { 
    cashSession, 
    pastCashSessions, 
    openCashSession, 
    addCashMovement, 
    closeCashSession, 
    currentUser, 
    addToast 
  } = useGestor();

  // Opening Modal
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [initialOpeningBalance, setInitialOpeningBalance] = useState(350);

  // Closing / Reconciliation Flow
  const [isReconciling, setIsReconciling] = useState(false);
  const [physicalCount, setPhysicalCount] = useState<PaymentBreakdown>({
    money: 0,
    pix: 0,
    bank_transfer: 0,
    credit_card: 0,
    debit_card: 0,
    others: 0,
  });
  const [differenceNotes, setDifferenceNotes] = useState('');

  // Add Movement Modal (Sangria / Suprimento / Despesa)
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [movType, setMovType] = useState<'supply' | 'bleeding' | 'expense'>('supply');
  const [movMethod, setMovMethod] = useState<PaymentMethod>('money');
  const [movAmount, setMovAmount] = useState(100);
  const [movDesc, setMovDesc] = useState('');
  const [movAuth, setMovAuth] = useState('');

  // Auto-fill physical count to match system (for quick testing)
  const handleAutoFillPhysical = () => {
    if (!cashSession) return;
    setPhysicalCount({ ...cashSession.systemBreakdown });
    addToast('info', 'Valores Preenchidos', 'A contagem foi preenchida com os totais apurados pelo sistema.');
  };

  const handleOpenRegister = (e: React.FormEvent) => {
    e.preventDefault();
    openCashSession(initialOpeningBalance);
    setShowOpenModal(false);
  };

  const handleCreateMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashSession) return;

    const amount = movType === 'bleeding' || movType === 'expense' ? -Math.abs(movAmount) : Math.abs(movAmount);
    addCashMovement(movType, movDesc || 'Movimentação avulsa de caixa', movMethod, amount, movAuth || currentUser.name);

    setShowMovementModal(false);
    setMovDesc('');
    setMovAuth('');
  };

  const handleFinalizeClosing = () => {
    if (!cashSession) return;

    const totalPhysical = Object.values(physicalCount).reduce((s, v) => s + (Number(v) || 0), 0);
    const diff = totalPhysical - cashSession.systemTotal;

    if (diff !== 0 && !differenceNotes.trim()) {
      addToast('error', 'Justificativa Obrigatória', 'Foi apurada divergência no caixa. É obrigatório registrar o motivo.');
      playErrorAlert();
      return;
    }

    closeCashSession(physicalCount, differenceNotes);
    setIsReconciling(false);
    setDifferenceNotes('');
  };

  const physicalTotal = Object.values(physicalCount).reduce((s, v) => s + (Number(v) || 0), 0);
  const diffTotal = cashSession ? physicalTotal - cashSession.systemTotal : 0;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Wallet className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Fechamento & Conferência de Caixa</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Controle diário de entradas, sangrias, suprimentos e conciliação por meio de pagamento.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(!cashSession || cashSession.status === 'closed') ? (
            <button
              onClick={() => setShowOpenModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Abrir Caixa do Dia</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMovementModal(true)}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                + Sangria / Suprimento
              </button>

              {!isReconciling ? (
                <button
                  onClick={() => {
                    setIsReconciling(true);
                    setPhysicalCount({ ...cashSession.systemBreakdown });
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Conferir & Fechar Caixa</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsReconciling(false)}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-400 hover:text-white"
                >
                  Cancelar Conferência
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cash Status Banner */}
      {cashSession && cashSession.status === 'open' ? (
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Caixa Operando</span>
                <span className="text-xs text-slate-400 font-mono">({cashSession.id})</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Aberto às {new Date(cashSession.openedAt).toLocaleTimeString('pt-BR')} por <strong>{cashSession.operatorName}</strong>
              </p>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400">Saldo Geral Apurado pelo Sistema</span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">
                R$ {cashSession.systemTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Breakdown by Payment Methods */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-800">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">Dinheiro Físico</span>
              <strong className="text-sm font-bold text-white font-mono">
                R$ {cashSession.systemBreakdown.money.toFixed(2)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">PIX Instantâneo</span>
              <strong className="text-sm font-bold text-emerald-400 font-mono">
                R$ {cashSession.systemBreakdown.pix.toFixed(2)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">Cartão de Crédito</span>
              <strong className="text-sm font-bold text-sky-400 font-mono">
                R$ {cashSession.systemBreakdown.credit_card.toFixed(2)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">Cartão de Débito</span>
              <strong className="text-sm font-bold text-indigo-400 font-mono">
                R$ {cashSession.systemBreakdown.debit_card.toFixed(2)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">Transferências (TED)</span>
              <strong className="text-sm font-bold text-amber-400 font-mono">
                R$ {cashSession.systemBreakdown.bank_transfer.toFixed(2)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">Outros Meios</span>
              <strong className="text-sm font-bold text-slate-300 font-mono">
                R$ {cashSession.systemBreakdown.others.toFixed(2)}
              </strong>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3 shadow-xl">
          <Wallet className="w-10 h-10 text-slate-600 mx-auto" />
          <h2 className="text-base font-bold text-white">Nenhum caixa aberto neste momento</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Para registrar vendas e movimentações em espécie, efetue a abertura informando o fundo de troco inicial.
          </p>
          <button
            onClick={() => setShowOpenModal(true)}
            className="px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition"
          >
            Abrir Caixa Agora
          </button>
        </div>
      )}

      {/* Active Reconciliation Panel (When User triggers Closing) */}
      {isReconciling && cashSession && (
        <div className="p-5 rounded-2xl bg-slate-900 border-2 border-rose-500/60 shadow-2xl space-y-4 animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-rose-400" />
                Conferência de Saldo & Apuração de Diferenças
              </h3>
              <p className="text-xs text-slate-400">
                Digite a contagem física real contada na gaveta e nos extratos das maquininhas / banco.
              </p>
            </div>

            <button
              onClick={handleAutoFillPhysical}
              className="text-xs text-sky-400 hover:underline font-semibold cursor-pointer"
            >
              Preencher com apurado do sistema (sem diferença)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { key: 'money', label: 'Dinheiro na Gaveta (R$)', sys: cashSession.systemBreakdown.money },
              { key: 'pix', label: 'PIX no Extrato (R$)', sys: cashSession.systemBreakdown.pix },
              { key: 'credit_card', label: 'Cartão Crédito (R$)', sys: cashSession.systemBreakdown.credit_card },
              { key: 'debit_card', label: 'Cartão Débito (R$)', sys: cashSession.systemBreakdown.debit_card },
              { key: 'bank_transfer', label: 'Transferências (R$)', sys: cashSession.systemBreakdown.bank_transfer },
              { key: 'others', label: 'Outros Meios (R$)', sys: cashSession.systemBreakdown.others },
            ].map(field => (
              <div key={field.key} className="space-y-1">
                <label className="block text-[11px] font-medium text-slate-400">{field.label}</label>
                <input
                  type="number"
                  step="0.01"
                  value={physicalCount[field.key as keyof PaymentBreakdown]}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setPhysicalCount(prev => ({ ...prev, [field.key]: val }));
                  }}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono font-bold"
                />
                <span className="text-[10px] text-slate-500 font-mono block">
                  Sistema: R$ {field.sys.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Difference Calculation Banner */}
          <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            diffTotal === 0 
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' 
              : diffTotal > 0 
              ? 'bg-sky-950/40 border-sky-800 text-sky-300' 
              : 'bg-rose-950/40 border-rose-800 text-rose-300'
          }`}>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">
                {diffTotal === 0 ? 'Conferência Exata (Sem Divergências)' : diffTotal > 0 ? 'Sobra de Caixa Identificada' : 'Falta de Caixa Identificada'}
              </p>
              <p className="text-[11px] opacity-80">
                Físico Contado: R$ {physicalTotal.toFixed(2)} | Sistema Calculado: R$ {cashSession.systemTotal.toFixed(2)}
              </p>
            </div>

            <div className="text-right font-mono">
              <span className="text-[10px] uppercase font-bold block">Diferença de Caixa</span>
              <strong className="text-xl font-black">
                {diffTotal > 0 ? '+' : ''} R$ {diffTotal.toFixed(2)}
              </strong>
            </div>
          </div>

          {/* Mandatory Notes if difference */}
          {diffTotal !== 0 && (
            <div>
              <label className="block text-xs font-bold text-rose-400 mb-1">
                Justificativa da Diferença de Caixa (Obrigatório)*
              </label>
              <textarea
                rows={2}
                value={differenceNotes}
                onChange={(e) => setDifferenceNotes(e.target.value)}
                placeholder="Explique a razão da sobra ou falta (ex: erro de troco no atendimento #1042)..."
                className="w-full text-xs bg-slate-950 border border-rose-800 rounded-xl p-2.5 text-white focus:outline-hidden"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setIsReconciling(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
            >
              Cancelar
            </button>
            <button
              onClick={handleFinalizeClosing}
              className="px-6 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg"
            >
              Concluir & Gravar Fechamento
            </button>
          </div>
        </div>
      )}

      {/* Movements Log of current open session */}
      {cashSession && cashSession.movements.length > 0 && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Movimentações do Caixa Atual ({cashSession.movements.length})
          </h3>

          <div className="divide-y divide-slate-800">
            {cashSession.movements.map(mov => (
              <div key={mov.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      mov.amount >= 0 ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                    }`}>
                      {mov.type.toUpperCase()}
                    </span>
                    <strong className="text-white">{mov.description}</strong>
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    {new Date(mov.timestamp).toLocaleTimeString('pt-BR')} • Operador: {mov.operatorName} • Meio: {mov.method.toUpperCase()}
                  </span>
                </div>

                <div className={`font-mono font-bold text-sm ${mov.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {mov.amount >= 0 ? '+' : ''} R$ {mov.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Closings History */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Histórico de Fechamentos Anteriores ({pastCashSessions.length})
        </h3>

        {pastCashSessions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">Nenhum fechamento registrado no histórico.</p>
        ) : (
          <div className="space-y-3">
            {pastCashSessions.map(sess => (
              <div key={sess.id} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">Caixa {sess.date}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                      {sess.id}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    Total: R$ {sess.systemTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>Operador: <strong className="text-slate-300">{sess.operatorName}</strong></span>
                  <span>Diferença: <strong className={sess.differenceTotal === 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    R$ {(sess.differenceTotal || 0).toFixed(2)}
                  </strong></span>
                  {sess.differenceNotes && (
                    <span className="italic text-slate-400">"{sess.differenceNotes}"</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Open Register */}
      {showOpenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2">Abertura Diária de Caixa</h3>
            <p className="text-xs text-slate-400 mb-4">
              Informe o saldo inicial (fundo de troco) disponível fisicamente na gaveta.
            </p>

            <form onSubmit={handleOpenRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Fundo de Troco Inicial (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={initialOpeningBalance}
                  onChange={(e) => setInitialOpeningBalance(parseFloat(e.target.value) || 0)}
                  className="w-full text-base font-bold bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOpenModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Confirmar Abertura
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Movement (Bleeding/Supply) */}
      {showMovementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3">Movimentação Avulsa de Caixa</h3>
            
            <form onSubmit={handleCreateMovement} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setMovType('supply')}
                  className={`py-2 text-xs font-semibold rounded-xl border transition ${
                    movType === 'supply' ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Suprimento (+)
                </button>
                <button
                  type="button"
                  onClick={() => setMovType('bleeding')}
                  className={`py-2 text-xs font-semibold rounded-xl border transition ${
                    movType === 'bleeding' ? 'bg-rose-950/80 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Sangria (-)
                </button>
                <button
                  type="button"
                  onClick={() => setMovType('expense')}
                  className={`py-2 text-xs font-semibold rounded-xl border transition ${
                    movType === 'expense' ? 'bg-amber-950/80 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Despesa (-)
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={movAmount}
                  onChange={(e) => setMovAmount(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Meio</label>
                <select
                  value={movMethod}
                  onChange={(e) => setMovMethod(e.target.value as PaymentMethod)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                >
                  <option value="money">Dinheiro Físico</option>
                  <option value="pix">PIX</option>
                  <option value="bank_transfer">Transferência</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Descrição</label>
                <input
                  type="text"
                  value={movDesc}
                  onChange={(e) => setMovDesc(e.target.value)}
                  placeholder="Ex: Pagamento motoboy / Retirada para cofre"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Autorizado por</label>
                <input
                  type="text"
                  value={movAuth}
                  onChange={(e) => setMovAuth(e.target.value)}
                  placeholder="Ex: Mariana Duarte (Gerente)"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMovementModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
