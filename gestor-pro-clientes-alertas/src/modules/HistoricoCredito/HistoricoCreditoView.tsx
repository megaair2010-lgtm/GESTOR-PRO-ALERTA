import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  User, 
  AlertTriangle, 
  Clock, 
  DollarSign, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Handshake, 
  Plus, 
  Search,
  Lock,
  ArrowRight
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { CustomerCreditProfile, PaymentPromise, CreditAgreement } from '../../types/gestor';
import { calculateCustomerCreditMetrics } from '../../utils/creditScore';

export const HistoricoCreditoView: React.FC = () => {
  const { 
    customers, 
    paymentRecords, 
    promises, 
    agreements, 
    addPaymentPromise, 
    addCreditAgreement,
    addCustomer,
    addToast 
  } = useGestor();

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');

  // New Customer Modal
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustDoc, setNewCustDoc] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');

  // New Promise Modal
  const [showPromiseModal, setShowPromiseModal] = useState(false);
  const [promiseDate, setPromiseDate] = useState(
    new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [promiseAmount, setPromiseAmount] = useState(500);
  const [promiseNotes, setPromiseNotes] = useState('');

  // New Agreement Modal
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [agrDebt, setAgrDebt] = useState(1500);
  const [agrRenegotiated, setAgrRenegotiated] = useState(1300);
  const [agrInstallments, setAgrInstallments] = useState(3);
  const [agrNotes, setAgrNotes] = useState('');

  // Installment Simulation for current client
  const [simInstallmentCount, setSimInstallmentCount] = useState(10);
  const [simInstallmentValue, setSimInstallmentValue] = useState(350);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.document.includes(searchTerm)
  );

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];

  // Calculate internal metrics dynamically
  const metrics = selectedCustomer ? calculateCustomerCreditMetrics(
    selectedCustomer.id,
    paymentRecords,
    promises,
    agreements,
    selectedCustomer.totalPurchasesCount,
    selectedCustomer.totalPurchasesValue
  ) : null;

  const customerHistory = paymentRecords.filter(p => p.customerId === selectedCustomerId);
  const customerPromises = promises.filter(p => p.customerId === selectedCustomerId);
  const customerAgreements = agreements.filter(a => a.customerId === selectedCustomerId);

  const scoreBadgeColors = {
    Excelente: 'bg-emerald-950/80 text-emerald-400 border-emerald-700/60',
    Bom: 'bg-sky-950/80 text-sky-400 border-sky-700/60',
    Moderado: 'bg-amber-950/80 text-amber-400 border-amber-700/60',
    Alerta: 'bg-orange-950/80 text-orange-400 border-orange-700/60',
    Crítico: 'bg-rose-950/80 text-rose-400 border-rose-700/60',
  };

  const handleSavePromise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    addPaymentPromise({
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      agreedDate: promiseDate,
      amount: promiseAmount,
      status: 'pending',
      notes: promiseNotes,
    });

    setShowPromiseModal(false);
    setPromiseNotes('');
  };

  const handleSaveAgreement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    addCreditAgreement({
      customerId: selectedCustomer.id,
      originalDebt: agrDebt,
      renegotiatedAmount: agrRenegotiated,
      installmentsCount: agrInstallments,
      installmentsPaid: 0,
      status: 'active',
      startDate: new Date().toISOString().split('T')[0],
      notes: agrNotes,
    });

    setShowAgreementModal(false);
    setAgrNotes('');
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    const created = addCustomer({
      name: newCustName.trim(),
      document: newCustDoc.trim() || 'Não informado',
      phone: newCustPhone.trim(),
      email: newCustEmail.trim(),
    });

    setSelectedCustomerId(created.id);
    setShowNewCustomerModal(false);
    setNewCustName('');
    setNewCustDoc('');
    setNewCustPhone('');
    setNewCustEmail('');
    addToast('success', 'Cliente Cadastrado', `${created.name} cadastrado com sucesso.`);
  };

  // Simulation result
  const simTotal = simInstallmentCount * simInstallmentValue;
  const isSimulationBlocked = metrics?.requiresManualReview || (metrics?.internalScore || 0) < 65;

  return (
    <div className="space-y-6">
      
      {/* Header & LGPD Compliance Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Histórico de Crédito Interno</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Pontualidade, acordos e promessas apurados estritamente com base nos dados da própria empresa.
          </p>
        </div>

        {/* Action Controls & Legal Disclaimer Badge */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowNewCustomerModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition active:scale-95 cursor-pointer shadow-md shadow-amber-950/40"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Novo Cliente</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 shadow-sm">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Conformidade LGPD:</strong> Análise 100% interna.
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Customer List Sidebar + Credit Analysis View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Customer Selector List (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Clientes ({customers.length})
            </span>
            <button
              onClick={() => setShowNewCustomerModal(true)}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-0.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar cliente por nome ou CPF..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-hidden focus:border-amber-500"
            />
          </div>

          <div className="space-y-1.5 max-h-[600px] overflow-y-auto">
            {filteredCustomers.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-950/60 border border-slate-800 text-slate-400 text-xs space-y-2">
                <User className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="font-bold text-white">Nenhum cliente cadastrado</p>
                <p className="text-[11px] text-slate-500">A base está zerada para você incluir um a um.</p>
                <button
                  onClick={() => setShowNewCustomerModal(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition cursor-pointer"
                >
                  + Cadastrar Primeiro Cliente
                </button>
              </div>
            ) : (
              filteredCustomers.map(cust => {
                const isSelected = cust.id === selectedCustomerId;
                return (
                  <button
                    key={cust.id}
                    onClick={() => setSelectedCustomerId(cust.id)}
                    className={`w-full text-left p-3 rounded-xl transition cursor-pointer border ${
                      isSelected 
                        ? 'bg-amber-950/40 border-amber-500/60 text-white' 
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-xs text-white truncate max-w-[170px]">{cust.name}</p>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        Score: {cust.internalScore}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span>{cust.document}</span>
                      {cust.requiresManualReview && (
                        <span className="text-[10px] text-rose-400 font-bold flex items-center gap-0.5">
                          <AlertTriangle className="w-3 h-3" /> Revisão
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Customer Credit Details (8 cols) or Empty State */}
        {selectedCustomer && metrics ? (
          <div className="lg:col-span-8 space-y-5">
            
            {/* Top Score Banner */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">{selectedCustomer.name}</h2>
                  <p className="text-xs text-slate-400">{selectedCustomer.document} • {selectedCustomer.phone || 'Telefone não informado'}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Pontualidade Interna</p>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black font-mono text-white">{metrics.internalScore}</span>
                      <span className="text-xs text-slate-400">/ 100</span>
                    </div>
                  </div>
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${scoreBadgeColors[metrics.scoreRating]}`}>
                    {metrics.scoreRating}
                  </span>
                </div>
              </div>

              {/* Alert for Manual Review Before New Installment Sales */}
              {metrics.requiresManualReview && (
                <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-rose-300 block mb-0.5">ALERTA OBRIGATÓRIO: Análise Manual Necessária</strong>
                    <p className="text-rose-200/90 leading-relaxed">
                      {metrics.manualReviewReason || 'Cliente possui pendências ou histórico de atrasos. Proibido aprovar venda a prazo sem autorização gerencial.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Statistical Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80">
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Pagamentos em Dia</span>
                  <strong className="text-base font-bold text-emerald-400 font-mono">
                    {metrics.paidOnTimeCount} ({metrics.punctualityRate}%)
                  </strong>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Qtd. de Atrasos</span>
                  <strong className="text-base font-bold text-amber-400 font-mono">
                    {metrics.latePaymentsCount}
                  </strong>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Maior Atraso Registrado</span>
                  <strong className="text-base font-bold text-rose-400 font-mono">
                    {metrics.maxDelayRecordedDays} dias
                  </strong>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Valor Vencido Atual</span>
                  <strong className="text-base font-bold text-white font-mono">
                    R$ {metrics.currentOverdueValue.toFixed(2)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Installment Sale Simulator Card */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Simulador de Aprovação para Venda Parcelada</h3>
                  <p className="text-xs text-slate-400">Verifique se o cliente está liberado para nova compra a prazo no crediário/carnê</p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-300">
                  Total: R$ {simTotal.toFixed(2)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Nº de Parcelas</label>
                  <input
                    type="number"
                    min="1"
                    max="36"
                    value={simInstallmentCount}
                    onChange={(e) => setSimInstallmentCount(parseInt(e.target.value, 10) || 1)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Valor da Parcela (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={simInstallmentValue}
                    onChange={(e) => setSimInstallmentValue(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Parecer do Sistema</label>
                  <div className={`p-2 rounded-xl text-xs font-bold text-center border ${
                    isSimulationBlocked 
                      ? 'bg-rose-950/60 border-rose-800 text-rose-300' 
                      : 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                  }`}>
                    {isSimulationBlocked ? 'Exige Parecer Gerencial' : 'Liberado pelo Score'}
                  </div>
                </div>
              </div>
            </div>

            {/* Promises of Payment & Agreements Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Promises Card */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-sky-400" />
                    Promessas de Pagamento ({customerPromises.length})
                  </h4>
                  <button
                    onClick={() => setShowPromiseModal(true)}
                    className="px-2 py-1 text-[11px] font-bold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Nova
                  </button>
                </div>

                {customerPromises.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">Nenhuma promessa pendente ou registrada.</p>
                ) : (
                  <div className="space-y-2">
                    {customerPromises.map(p => (
                      <div key={p.id} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white font-mono">R$ {p.amount.toFixed(2)}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            p.status === 'kept' ? 'bg-emerald-950 text-emerald-300' : p.status === 'broken' ? 'bg-rose-950 text-rose-300' : 'bg-amber-950 text-amber-300'
                          }`}>
                            {p.status === 'kept' ? 'Cumprida' : p.status === 'broken' ? 'Quebrada' : 'Em Aberto'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">Data prometida: {p.agreedDate}</p>
                        {p.notes && <p className="text-[11px] text-slate-500 italic">"{p.notes}"</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Agreements Card */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Handshake className="w-3.5 h-3.5 text-purple-400" />
                    Acordos & Renegociações ({customerAgreements.length})
                  </h4>
                  <button
                    onClick={() => setShowAgreementModal(true)}
                    className="px-2 py-1 text-[11px] font-bold rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Novo
                  </button>
                </div>

                {customerAgreements.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">Nenhum acordo formal de dívida registrado.</p>
                ) : (
                  <div className="space-y-2">
                    {customerAgreements.map(a => (
                      <div key={a.id} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">Acordo: R$ {a.renegotiatedAmount.toFixed(2)} em {a.installmentsCount}x</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-950 text-purple-300">
                            {a.status === 'active' ? 'Ativo' : a.status === 'completed' ? 'Quitado' : 'Descumprido'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">Dívida original: R$ {a.originalDebt.toFixed(2)} | Início: {a.startDate}</p>
                        {a.notes && <p className="text-[11px] text-slate-500 italic">"{a.notes}"</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Payment History Log */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                Histórico Detalhado de Pagamentos ({customerHistory.length})
              </h4>

              {customerHistory.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">Nenhum pagamento registrado no histórico deste cliente.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase">
                      <tr>
                        <th className="p-2">Parcela</th>
                        <th className="p-2">Vencimento</th>
                        <th className="p-2">Data Pago</th>
                        <th className="p-2">Valor</th>
                        <th className="p-2">Atraso</th>
                        <th className="p-2">Situação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono text-slate-300">
                      {customerHistory.map(rec => (
                        <tr key={rec.id} className="hover:bg-slate-800/40">
                          <td className="p-2">#{rec.installmentNumber}</td>
                          <td className="p-2">{rec.dueDate}</td>
                          <td className="p-2">{rec.paidDate || 'Em aberto'}</td>
                          <td className="p-2 font-bold text-white">R$ {rec.amount.toFixed(2)}</td>
                          <td className="p-2">
                            {rec.daysOverdue > 0 ? (
                              <span className="text-rose-400 font-bold">{rec.daysOverdue} dias</span>
                            ) : (
                              <span className="text-emerald-400">0 dias</span>
                            )}
                          </td>
                          <td className="p-2">
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                              rec.status === 'paid_on_time' 
                                ? 'bg-emerald-950 text-emerald-300' 
                                : rec.status === 'paid_late' 
                                ? 'bg-amber-950 text-amber-300' 
                                : 'bg-rose-950 text-rose-300'
                            }`}>
                              {rec.status === 'paid_on_time' ? 'Em dia' : rec.status === 'paid_late' ? 'Pago c/ atraso' : 'Vencido'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="lg:col-span-8 p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4 shadow-xl flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-8 h-8" />
            </div>
            <div className="max-w-md">
              <h3 className="text-base font-bold text-white">Planilha de Clientes Zerada</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Nenhum cliente cadastrado no momento. A base foi iniciada do zero para você cadastrar cliente por cliente ou importar via IA Lançamento.
              </p>
            </div>
            <button
              onClick={() => setShowNewCustomerModal(true)}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-500 text-slate-950 transition shadow-lg cursor-pointer"
            >
              + Cadastrar Primeiro Cliente
            </button>
          </div>
        )}

      </div>

      {/* Modal: New Payment Promise */}
      {showPromiseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3">Registrar Promessa de Pagamento</h3>
            <form onSubmit={handleSavePromise} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Data Prometida</label>
                <input
                  type="date"
                  value={promiseDate}
                  onChange={(e) => setPromiseDate(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Valor Prometido (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={promiseAmount}
                  onChange={(e) => setPromiseAmount(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Anotações / Justificativa</label>
                <textarea
                  rows={3}
                  value={promiseNotes}
                  onChange={(e) => setPromiseNotes(e.target.value)}
                  placeholder="Ex: Cliente informou que receberá fatura de cliente na sexta-feira..."
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPromiseModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white"
                >
                  Salvar Promessa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Agreement */}
      {showAgreementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3">Registrar Acordo de Renegociação</h3>
            <form onSubmit={handleSaveAgreement} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Valor Original da Dívida (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={agrDebt}
                  onChange={(e) => setAgrDebt(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Valor Renegociado Acordado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={agrRenegotiated}
                  onChange={(e) => setAgrRenegotiated(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Número de Parcelas do Acordo</label>
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={agrInstallments}
                  onChange={(e) => setAgrInstallments(parseInt(e.target.value, 10) || 1)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Condições do Acordo</label>
                <textarea
                  rows={2}
                  value={agrNotes}
                  onChange={(e) => setAgrNotes(e.target.value)}
                  placeholder="Ex: Isenção de multa punitiva se pagar as parcelas sempre até o dia 10."
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAgreementModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white"
                >
                  Firmar Acordo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Customer */}
      {showNewCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3">Cadastrar Novo Cliente</h3>
            <p className="text-xs text-slate-400 mb-4">Adicione o cliente para gerenciar suas compras, parcelas e histórico de crédito interno.</p>
            <form onSubmit={handleSaveCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-hidden focus:border-amber-500"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">CPF ou CNPJ</label>
                <input
                  type="text"
                  value={newCustDoc}
                  onChange={(e) => setNewCustDoc(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-hidden focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">WhatsApp / Telefone</label>
                <input
                  type="text"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="(11) 98765-4321"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-hidden focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">E-mail</label>
                <input
                  type="email"
                  value={newCustEmail}
                  onChange={(e) => setNewCustEmail(e.target.value)}
                  placeholder="cliente@email.com"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewCustomerModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition cursor-pointer"
                >
                  Cadastrar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

