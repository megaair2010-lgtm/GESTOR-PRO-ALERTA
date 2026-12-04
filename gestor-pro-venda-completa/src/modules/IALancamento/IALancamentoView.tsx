import { VendaCompleta } from './VendaCompleta';
import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Clock, 
  User, 
  Package, 
  DollarSign, 
  Calendar, 
  Layers, 
  ShieldCheck, 
  Check, 
  X, 
  Edit2, 
  Trash2,
  HelpCircle,
  TrendingUp,
  FileCheck2,
  ArrowRight
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { 
  AIInterpretationResult, 
  AISaleDraft, 
  AIStockDraft, 
  AIPaymentDraft, 
  AITaskDraft 
} from '../../types/gestor';
import { playBarcodeBeep, playSuccessChime, playErrorAlert } from '../../utils/audio';

const QUICK_EXAMPLES = [
  {
    title: 'Vendas Parceladas (15x350)',
    text: `João TV 15x350\nRuan iPhone 15 15x350\nEstoque 3 telefone 256 1 iPhone 14 Plus`,
  },
  {
    title: 'Venda com Entrada + Parcelas',
    text: `Vendi 2 celulares para João, entrada de 500 e restante em 5 vezes.`,
  },
  {
    title: 'Entrada Direta de Estoque',
    text: `Entraram 5 iPhones 15 de 256 GB no estoque.`,
  },
  {
    title: 'Pagamento de Parcela de Hoje',
    text: `Pedro pagou 350 da parcela de hoje.`,
  },
  {
    title: 'Lembrete de Cobrança em Atraso',
    text: `João está atrasado, criar tarefa para cobrar amanhã.`,
  },
];

interface IALancamentoViewProps {
  initialText?: string;
}

export const IALancamentoView: React.FC<IALancamentoViewProps> = ({ initialText }) => {
  const { 
    customers, 
    products, 
    confirmAIBatch, 
    reverseAIBatch, 
    aiBatches, 
    currentUser, 
    addToast 
  } = useGestor();

  const [rawText, setRawText] = useState(initialText || '');

  React.useEffect(() => {
    if (initialText) {
      setRawText(initialText);
    }
  }, [initialText]);

  const [isInterpreting, setIsInterpreting] = useState(false);
  const [interpretation, setInterpretation] = useState<AIInterpretationResult | null>(null);
  const [activeTab, setActiveTab] = useState<'launcher' | 'history'>('launcher');
  const [reversalReasonModal, setReversalReasonModal] = useState<string | null>(null);
  const [reversalReasonText, setReversalReasonText] = useState('');

  // Call the server API for AI interpretation
  const handleInterpret = async () => {
    if (!rawText.trim()) {
      addToast('warning', 'Campo Vazio', 'Digite ou cole as anotações para a IA interpretar.');
      return;
    }

    setIsInterpreting(true);
    try {
      const response = await fetch('/api/ai/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          existingCustomers: customers.map(c => ({ id: c.id, name: c.name, document: c.document })),
          existingProducts: products.map(p => ({ id: p.id, name: p.name, barcode: p.barcode, stockCurrent: p.stockCurrent, salePrice: p.salePrice })),
        }),
      });

      if (!response.ok) {
        throw new Error('Erro na resposta do servidor');
      }

      const data: AIInterpretationResult = await response.json();
      setInterpretation(data);
      playSuccessChime();
      addToast('success', 'Interpretação Concluída', 'Revise os dados antes de confirmar a gravação.');
    } catch (err: any) {
      console.error('AI Interpretation error:', err);
      playErrorAlert();
      addToast('error', 'Falha na Interpretação', 'A IA está indisponível. Use o cadastro completo acima para registrar sem IA.');
    } finally {
      setIsInterpreting(false);
    }
  };

  // Modify Draft Items in Preview
  const handleRemoveSale = (id: string) => {
    if (!interpretation) return;
    setInterpretation({
      ...interpretation,
      sales: interpretation.sales.filter(s => s.id !== id),
    });
  };

  const handleRemoveStock = (id: string) => {
    if (!interpretation) return;
    setInterpretation({
      ...interpretation,
      stockMovements: interpretation.stockMovements.filter(m => m.id !== id),
    });
  };

  const handleRemovePayment = (id: string) => {
    if (!interpretation) return;
    setInterpretation({
      ...interpretation,
      payments: interpretation.payments.filter(p => p.id !== id),
    });
  };

  const handleRemoveTask = (id: string) => {
    if (!interpretation) return;
    setInterpretation({
      ...interpretation,
      tasks: interpretation.tasks.filter(t => t.id !== id),
    });
  };

  const handleConfirm = () => {
    if (!interpretation) return;
    const result = confirmAIBatch(interpretation);
    if (result.success) {
      setInterpretation(null);
      setRawText('');
      setActiveTab('history');
    }
  };

  const handleCancelPreview = () => {
    setInterpretation(null);
    addToast('info', 'Prévia Descartada', 'Nenhum dado foi gravado no banco.');
  };

  const handleTriggerReversal = (batchId: string) => {
    setReversalReasonModal(batchId);
    setReversalReasonText('');
  };

  const handleConfirmReversal = () => {
    if (!reversalReasonModal) return;
    const res = reverseAIBatch(reversalReasonModal, reversalReasonText || 'Estorno solicitado pelo operador');
    if (res.success) {
      setReversalReasonModal(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">IA de Lançamento Inteligente</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Versão 2.4 Pro
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Digite, cole ou envie anotações em texto livre. A IA classifica clientes, vendas, parcelas, estoque e tarefas antes de gravar.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('launcher')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'launcher' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Novo Lançamento
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'history' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Histórico ({aiBatches.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'launcher' && (
        <div className="space-y-6">
          
          <VendaCompleta />
          {/* Main Input Card */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl -z-10 pointer-events-none" />

            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                Campo de Entrada — Digite suas vendas, compras ou movimentações...
              </label>
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Português (BR) • Entende 15x350, modelos e entradas
              </span>
            </div>

            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Exemplo:&#10;João TV 15x350&#10;Ruan iPhone 15 15x350&#10;Estoque 3 telefone 256 1 iPhone 14 Plus&#10;Pedro pagou 350 da parcela de hoje"
              className="w-full text-sm sm:text-base font-sans bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-slate-100 placeholder:text-slate-600 focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition leading-relaxed"
            />

            {/* Quick Example Chips */}
            <div className="mt-3">
              <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Modelos de teste rápido (clique para preencher):</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_EXAMPLES.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setRawText(ex.text)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-purple-950/60 hover:text-purple-300 border border-slate-700/60 text-slate-300 transition active:scale-95 cursor-pointer text-left"
                  >
                    {ex.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Nenhum dado é gravado antes da sua conferência.</span>
              </div>

              <div className="flex items-center gap-2">
                {rawText && (
                  <button
                    onClick={() => setRawText('')}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
                <button
                  onClick={handleInterpret}
                  disabled={isInterpreting || !rawText.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-950/40 disabled:opacity-50 transition active:scale-95 cursor-pointer"
                >
                  {isInterpreting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processando com IA...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Interpretar com IA</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Conference & Preview Panel */}
          {interpretation && (
            <div className="rounded-2xl bg-slate-900 border-2 border-purple-600/50 p-4 sm:p-6 shadow-2xl space-y-5 animate-in fade-in duration-300">
              
              {/* Header of Preview */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-purple-400" />
                    <h2 className="text-lg font-bold text-white">Tela de Conferência & Validação</h2>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Prévia Provisória
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {interpretation.summary}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Valor Total Reconhecido</span>
                    <p className="text-lg font-extrabold text-emerald-400 font-mono">
                      R$ {interpretation.totalCalculatedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Warnings and Alerts Banner */}
              {(interpretation.missingFieldsAlerts.length > 0 || interpretation.duplicityAlerts.length > 0) && (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Atenção aos detalhes antes de salvar:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 pl-1 text-[11px] text-amber-200/90">
                    {interpretation.missingFieldsAlerts.map((msg, i) => (
                      <li key={i}>{msg}</li>
                    ))}
                    {interpretation.duplicityAlerts.map((msg, i) => (
                      <li key={i}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Categorized Recognized Entities */}
              <div className="grid grid-cols-1 gap-5">
                
                {/* 1. Vendas e Parcelas */}
                {interpretation.sales.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-emerald-400" />
                        Vendas Identificadas ({interpretation.sales.length})
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Total a prazo gera cronograma de recebimentos futuros
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {interpretation.sales.map((sale) => (
                        <div 
                          key={sale.id}
                          className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition space-y-2.5 relative"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-white">{sale.customerName}</span>
                                {sale.isNewCustomer ? (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                                    Novo Cliente
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                                    Cliente Existente
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-0.5">
                                {sale.items.map(it => `${it.quantity}x ${it.productName}`).join(', ')}
                              </p>
                            </div>

                            <button
                              onClick={() => handleRemoveSale(sale.id)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                              title="Remover venda da prévia"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Mathematical breakdown */}
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80 text-xs space-y-1 font-mono">
                            <div className="flex justify-between text-slate-300">
                              <span>Parcelamento:</span>
                              <strong className="text-white">
                                {sale.installmentsCount}x de R$ {sale.installmentAmount.toFixed(2)}
                              </strong>
                            </div>
                            {sale.downPayment > 0 && (
                              <div className="flex justify-between text-sky-400">
                                <span>Entrada imediata ({sale.downPaymentMethod.toUpperCase()}):</span>
                                <strong>R$ {sale.downPayment.toFixed(2)}</strong>
                              </div>
                            )}
                            <div className="flex justify-between border-t border-slate-800 pt-1 font-bold text-emerald-400">
                              <span>Total Calculado:</span>
                              <span>R$ {sale.totalAmount.toFixed(2)}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>Vencimento 1ª parcela: <strong>{sale.firstDueDate}</strong></span>
                            <span>Baixar estoque: <strong>{sale.deductStock ? 'Sim' : 'Não'}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Movimentações de Estoque */}
                {interpretation.stockMovements.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <Package className="w-4 h-4 text-sky-400" />
                      Entradas e Ajustes de Estoque ({interpretation.stockMovements.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {interpretation.stockMovements.map((mov) => (
                        <div 
                          key={mov.id}
                          className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                                {mov.type === 'in' ? '+ ENTRADA' : '- SAÍDA'}
                              </span>
                              <span className="font-bold text-xs text-white">
                                {mov.quantity} unidade(s)
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1">{mov.productName}</p>
                            <p className="text-[10px] text-slate-500">{mov.reason}</p>
                          </div>

                          <button
                            onClick={() => handleRemoveStock(mov.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Pagamentos e Recebimentos */}
                {interpretation.payments.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-amber-400" />
                      Recebimentos & Pagamentos Registrados ({interpretation.payments.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {interpretation.payments.map((pay) => (
                        <div 
                          key={pay.id}
                          className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-bold text-xs text-white">{pay.customerName}</p>
                            <p className="text-xs text-slate-400">{pay.notes}</p>
                            <div className="flex items-center gap-2 mt-1 text-[11px]">
                              <span className="text-amber-400 font-bold font-mono">
                                R$ {pay.amount.toFixed(2)}
                              </span>
                              <span className="text-slate-500 uppercase">
                                • {pay.paymentMethod} • Entra no {pay.destination}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleRemovePayment(pay.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Tarefas e Cobranças */}
                {interpretation.tasks.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-400" />
                      Tarefas & Lembretes de Cobrança ({interpretation.tasks.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {interpretation.tasks.map((task) => (
                        <div 
                          key={task.id}
                          className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                                {task.category.toUpperCase()}
                              </span>
                              <span className="font-bold text-xs text-white">{task.title}</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">{task.description}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">Prazo: {task.dueDate}</p>
                          </div>

                          <button
                            onClick={() => handleRemoveTask(task.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Confirmation Footer */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <User className="w-4 h-4 text-purple-400" />
                  <span>Operador responsável: <strong className="text-white">{currentUser.name}</strong> ({currentUser.role})</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancelPreview}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                  >
                    Cancelar
                  </button>

                  <button
                    onClick={handleConfirm}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 transition active:scale-95 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar Lançamentos</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Histórico de Lotes Confirmados via IA ({aiBatches.length})
            </h2>
            <span className="text-xs text-slate-500">
              Todos os lançamentos mantêm trilha de auditoria e suporte a estorno
            </span>
          </div>

          {aiBatches.length === 0 ? (
            <div className="text-center py-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-xs">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              Nenhum lote foi confirmado por IA ainda. Use a aba "Novo Lançamento" para iniciar.
            </div>
          ) : (
            <div className="space-y-3">
              {aiBatches.map(batch => (
                <div 
                  key={batch.id}
                  className={`p-4 rounded-2xl border transition ${
                    batch.isReversed 
                      ? 'bg-slate-950/60 border-slate-800 opacity-60' 
                      : 'bg-slate-900 border-slate-800 shadow-md'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-purple-400">{batch.id}</span>
                      {batch.isReversed ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800">
                          Estornado
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                          Efetivado
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                      <span>{new Date(batch.timestamp).toLocaleString('pt-BR')}</span>
                      <span>Operador: <strong className="text-slate-200">{batch.operatorName}</strong></span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-sans mb-3 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 font-mono">
                    "{batch.rawText}"
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs">
                    <div className="flex items-center gap-4 text-slate-400">
                      <span>Vendas: <strong className="text-white">{batch.counts.sales}</strong></span>
                      <span>Estoque: <strong className="text-white">{batch.counts.stockMovements}</strong></span>
                      <span>Pagamentos: <strong className="text-white">{batch.counts.payments}</strong></span>
                      <span>Total: <strong className="text-emerald-400 font-mono">R$ {batch.totalValue.toFixed(2)}</strong></span>
                    </div>

                    {!batch.isReversed && (
                      <button
                        onClick={() => handleTriggerReversal(batch.id)}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/60 transition cursor-pointer"
                        title="Desfazer lançamentos através de estorno com trilha de auditoria"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Estornar Lote</span>
                      </button>
                    )}

                    {batch.isReversed && (
                      <span className="text-[11px] text-rose-400 italic">
                        Estornado por {batch.reversedBy}: {batch.reversalReason}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reversal Confirmation Modal */}
      {reversalReasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-rose-400" />
              Confirmar Estorno Auditável
            </h3>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              O estorno irá remover os registros de recebimento e tarefas associadas ao lote <strong>{reversalReasonModal}</strong>. Essa operação será gravada na trilha de auditoria.
            </p>

            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-400 mb-1">Motivo do Estorno (Obrigatório)</label>
              <input
                type="text"
                value={reversalReasonText}
                onChange={(e) => setReversalReasonText(e.target.value)}
                placeholder="Ex: Lançamento duplicado ou erro na anotação do vendedor"
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-hidden focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setReversalReasonModal(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white"
              >
                Voltar
              </button>
              <button
                onClick={handleConfirmReversal}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md"
              >
                Confirmar Estorno
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
