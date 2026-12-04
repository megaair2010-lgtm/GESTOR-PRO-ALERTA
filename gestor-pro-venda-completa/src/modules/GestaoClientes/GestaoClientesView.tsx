import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  ShieldCheck, 
  ShieldAlert, 
  Phone, 
  Mail, 
  MapPin, 
  DollarSign, 
  CreditCard, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  FileText,
  UserCheck,
  TrendingUp,
  Percent,
  Calendar,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { CustomerCreditProfile, PaymentRecord, PaymentPromise, CreditAgreement } from '../../types/gestor';

export const GestaoClientesView: React.FC = () => {
  const { 
    customers, 
    paymentRecords,
    settleInstallment, 
    promises, 
    agreements, 
    addCustomer, 
    updateCustomer, 
    deleteCustomer, 
    addPaymentPromise,
    addToast 
  } = useGestor();

  const today = new Date().toLocaleDateString('en-CA', {timeZone:'America/Sao_Paulo'});
  const pending = (p: PaymentRecord) => p.status === 'pending' || p.status === 'overdue';
  const balance = (id: string) => paymentRecords.filter(p=>p.customerId===id && pending(p)).reduce((a,p)=>a+p.amount,0);
  const overdue = (id: string) => paymentRecords.filter(p=>p.customerId===id && pending(p) && p.dueDate<today).reduce((a,p)=>a+p.amount,0);
  const money = (n:number) => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'pending' | 'blocked'>('ALL');
  const [scoreFilter, setScoreFilter] = useState<'ALL' | 'Excelente' | 'Bom' | 'Regular' | 'Crítico'>('ALL');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerCreditProfile | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerCreditProfile | null>(null);

  // New Promise modal inside detail modal
  const [isPromiseModalOpen, setIsPromiseModalOpen] = useState(false);
  const [promiseAmount, setPromiseAmount] = useState('');
  const [promiseDate, setPromiseDate] = useState('');
  const [promiseNotes, setPromiseNotes] = useState('');

  // Form State for Create / Edit
  const [formData, setFormData] = useState({
    name: '',
    document: '',
    phone: '',
    email: '',
    address: '',
    city: 'Curitiba',
    state: 'PR',
    creditLimit: '5000',
    creditUsed: '0',
    status: 'active' as 'active' | 'pending' | 'blocked',
    scoreRating: 'Bom' as CustomerCreditProfile['scoreRating'],
  });

  const resetForm = () => {
    setFormData({
      name: '',
      document: '',
      phone: '',
      email: '',
      address: '',
      city: 'Curitiba',
      state: 'PR',
      creditLimit: '5000',
      creditUsed: '0',
      status: 'active',
      scoreRating: 'Bom',
    });
  };

  const handleOpenCreate = () => {
    resetForm();
    setEditingCustomer(null);
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (customer: CustomerCreditProfile) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      document: customer.document,
      phone: customer.phone,
      email: customer.email,
      address: customer.address || '',
      city: customer.city || 'Curitiba',
      state: customer.state || 'PR',
      creditLimit: (customer.creditLimit || 5000).toString(),
      creditUsed: (customer.creditUsed || customer.currentOverdueValue || 0).toString(),
      status: (customer.status as any) || (customer.currentOverdueValue > 0 ? 'pending' : 'active'),
      scoreRating: customer.scoreRating,
    });
    setIsCreateModalOpen(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      addToast('error', 'Nome Obrigatório', 'Informe o nome do cliente.');
      return;
    }

    const creditLimitNum = parseFloat(formData.creditLimit) || 0;
    const creditUsedNum = parseFloat(formData.creditUsed) || 0;

    let scoreNum = 75;
    if (formData.scoreRating === 'Excelente') scoreNum = 95;
    else if (formData.scoreRating === 'Bom') scoreNum = 80;
    else if (formData.scoreRating === 'Regular') scoreNum = 60;
    else scoreNum = 35;

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, {
        name: formData.name,
        document: formData.document,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        creditLimit: creditLimitNum,
        creditUsed: creditUsedNum,
        status: formData.status,
        scoreRating: formData.scoreRating,
        internalScore: scoreNum,
      });
      setIsCreateModalOpen(false);
      setEditingCustomer(null);
    } else {
      addCustomer({
        name: formData.name,
        document: formData.document,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        creditLimit: creditLimitNum,
        creditUsed: creditUsedNum,
        status: formData.status,
        scoreRating: formData.scoreRating,
        internalScore: scoreNum,
        totalPurchasesCount: 0,
        totalPurchasesValue: 0,
        paidOnTimeCount: 0,
        latePaymentsCount: 0,
        maxDelayRecordedDays: 0,
        currentOverdueValue: creditUsedNum,
        requiresManualReview: false,
        paymentPromises: [],
        agreements: [],
        paymentHistory: [],
      });
      setIsCreateModalOpen(false);
    }
  };

  const handleDelete = (customer: CustomerCreditProfile) => {
    if (window.confirm(`Tem certeza que deseja excluir o cliente "${customer.name}"?`)) {
      deleteCustomer(customer.id);
    }
  };

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = 
        c.name.toLowerCase().includes(q) ||
        c.document.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q);

      const custStatus = c.status || (c.currentOverdueValue > 0 ? 'pending' : 'active');
      const matchesStatus = statusFilter === 'ALL' || custStatus === statusFilter;
      const matchesScore = scoreFilter === 'ALL' || c.scoreRating === scoreFilter;

      return matchesSearch && matchesStatus && matchesScore;
    });
  }, [customers, searchTerm, statusFilter, scoreFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalCount = customers.length;
    const totalCreditLimit = customers.reduce((sum, c) => sum + (c.creditLimit || 5000), 0);
    const totalCreditUsed = customers.reduce((sum, c) => sum + balance(c.id), 0);
    const totalAvailable = Math.max(0, totalCreditLimit - totalCreditUsed);
    const overdueCount = customers.filter(c => overdue(c.id)>0).length;
    const totalSalesVolume = customers.reduce((sum, c) => sum + (c.totalPurchasesValue || 0), 0);

    return {
      totalCount,
      totalCreditLimit,
      totalCreditUsed,
      totalAvailable,
      overdueCount,
      totalSalesVolume,
    };
  }, [customers, paymentRecords, today]);

  // Get Customer's related payments
  const viewingCustomerPayments = useMemo(() => {
    if (!viewingCustomer) return [];
    return paymentRecords.filter(p => p.customerId === viewingCustomer.id);
  }, [paymentRecords, viewingCustomer]);

  // Handle Create Promise for customer
  const handleCreatePromise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingCustomer) return;
    const val = parseFloat(promiseAmount);
    if (!val || !promiseDate) {
      addToast('error', 'Campos Incompletos', 'Informe o valor e a data prometida.');
      return;
    }

    addPaymentPromise({
      customerId: viewingCustomer.id,
      customerName: viewingCustomer.name,
      amount: val,
      amountPromised: val,
      agreedDate: promiseDate,
      promiseDate,
      status: 'pending',
      operatorName: 'Operador Logado',
      notes: promiseNotes || 'Promessa acordada em contato direto',
    });

    setIsPromiseModalOpen(false);
    setPromiseAmount('');
    setPromiseDate('');
    setPromiseNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Gestão de Clientes</h1>
              <p className="text-xs text-slate-400">Cadastro centralizado, histórico de compras, controle de crédito e análise de risco.</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Cliente</span>
        </button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Total Clientes</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-white">{metrics.totalCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Cadastros na base</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Limite Concedido</span>
            <CreditCard className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-lg font-bold text-sky-400">
            R$ {metrics.totalCreditLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Crédito rotativo total</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Crédito Utilizado</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-amber-400">
            R$ {metrics.totalCreditUsed.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Em haver / devedor</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Limite Disponível</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400">
            R$ {metrics.totalAvailable.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Margem liberada</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Com Pendências</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-lg font-bold text-rose-400">{metrics.overdueCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Atraso ou sob análise</div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, CPF/CNPJ, telefone ou e-mail..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">Todos os Status</option>
            <option value="active">Em Dia (Ativo)</option>
            <option value="pending">Com Pendência</option>
            <option value="blocked">Bloqueado</option>
          </select>

          {/* Score Rating Filter */}
          <select
            value={scoreFilter}
            onChange={(e) => setScoreFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">Todos os Scores</option>
            <option value="Excelente">Score Excelente (90+)</option>
            <option value="Bom">Score Bom (70-89)</option>
            <option value="Regular">Score Regular (50-69)</option>
            <option value="Crítico">Score Crítico (&lt;50)</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-3">Contato & Cidade</th>
                <th className="py-3.5 px-3">Compras</th>
                <th className="py-3.5 px-3">Limite de Crédito</th>
                <th className="py-3.5 px-3">Utilizado / Devedor</th>
                <th className="py-3.5 px-3">Score</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                    <p className="text-sm font-medium text-slate-300">Nenhum cliente encontrado</p>
                    <p className="text-xs text-slate-500 mt-0.5">Tente ajustar a busca ou cadastre um novo cliente.</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(customer => {
                  const limit = customer.creditLimit || 5000;
                  const used = balance(customer.id);
                  const usagePercent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
                  const custStatus = customer.status === 'blocked' ? 'blocked' : overdue(customer.id)>0 ? 'pending' : 'active';

                  return (
                    <tr key={customer.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-sm">
                            {customer.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <button
                              onClick={() => setViewingCustomer(customer)}
                              className="font-semibold text-white hover:text-purple-300 text-left transition cursor-pointer"
                            >
                              {customer.name}
                            </button>
                            <p className="text-[11px] text-slate-400">{customer.document || 'CPF/CNPJ não inf.'}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5">
                          {customer.phone && (
                            <div className="flex items-center gap-1.5 text-slate-300">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{customer.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                            <MapPin className="w-3 h-3 text-slate-500" />
                            <span>{customer.city || 'Curitiba'} - {customer.state || 'PR'}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div>
                          <span className="font-semibold text-white">
                            R$ {(customer.totalPurchasesValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                          <p className="text-[11px] text-slate-400">{customer.totalPurchasesCount || 0} compras</p>
                          <p>{[...new Set(paymentRecords.filter(p=>p.customerId===customer.id).map(p=>p.productDescription).filter(Boolean))].join('; ') || 'Produto não informado'}</p>
                          <p>{paymentRecords.filter(p=>p.customerId===customer.id && !pending(p)).length}/{paymentRecords.filter(p=>p.customerId===customer.id).length} parcelas registradas pagas</p>
                          <p className="text-rose-400">Atraso: {money(overdue(customer.id))}</p>
                          <p>Próximo vencimento: {paymentRecords.filter(p=>p.customerId===customer.id && pending(p)).map(p=>p.dueDate).sort()[0] || '—'}</p>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-semibold text-sky-400">
                          R$ {limit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className={used > 0 ? 'text-amber-400 font-semibold' : 'text-slate-400'}>
                              R$ {used.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            <span className="text-slate-400">{usagePercent}%</span>
                          </div>
                          <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                usagePercent > 90 ? 'bg-rose-500' : usagePercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${usagePercent}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          customer.scoreRating === 'Excelente'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : customer.scoreRating === 'Bom'
                            ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                            : customer.scoreRating === 'Regular'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {customer.internalScore} • {customer.scoreRating}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          custStatus === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : custStatus === 'pending'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            custStatus === 'active' ? 'bg-emerald-400' : custStatus === 'pending' ? 'bg-amber-400' : 'bg-rose-400'
                          }`} />
                          {custStatus === 'active' ? 'Em dia' : custStatus === 'pending' ? 'Pendência' : 'Bloqueado'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingCustomer(customer)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                            title="Ver Perfil & Histórico"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(customer)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                            title="Editar Cliente"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(customer)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Create / Edit Customer */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingCustomer ? 'Editar Cliente' : 'Novo Cliente'}
                  </h3>
                  <p className="text-xs text-slate-400">Preencha as informações cadastrais e condições de crédito.</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome Completo / Razão Social *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: João Silva ou MegaAir Soluções ME"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">CPF ou CNPJ</label>
                  <input
                    type="text"
                    value={formData.document}
                    onChange={(e) => setFormData(prev => ({ ...prev, document: e.target.value }))}
                    placeholder="000.000.000-00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="(41) 99999-9999"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">E-mail</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="cliente@email.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Endereço</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Rua, número e bairro"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cidade / UF</label>
                  <input
                    type="text"
                    value={`${formData.city} - ${formData.state}`}
                    onChange={(e) => {
                      const parts = e.target.value.split('-');
                      setFormData(prev => ({ 
                        ...prev, 
                        city: parts[0]?.trim() || 'Curitiba', 
                        state: parts[1]?.trim() || 'PR' 
                      }));
                    }}
                    placeholder="Curitiba - PR"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
                <h4 className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">Políticas de Crédito</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Limite de Crédito (R$)</label>
                    <input
                      type="number"
                      step="50"
                      value={formData.creditLimit}
                      onChange={(e) => setFormData(prev => ({ ...prev, creditLimit: e.target.value }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Saldo Devedor Inicial (R$)</label>
                    <input
                      type="number"
                      step="10"
                      value={formData.creditUsed}
                      onChange={(e) => setFormData(prev => ({ ...prev, creditUsed: e.target.value }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Classificação Score</label>
                    <select
                      value={formData.scoreRating}
                      onChange={(e) => setFormData(prev => ({ ...prev, scoreRating: e.target.value as any }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="Excelente">Excelente (Baixo Risco)</option>
                      <option value="Bom">Bom (Padrão Comercial)</option>
                      <option value="Regular">Regular (Monitorar)</option>
                      <option value="Crítico">Crítico (Alto Risco)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Status Cadastral</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="active">Em Dia (Liberado)</option>
                      <option value="pending">Com Pendência</option>
                      <option value="blocked">Bloqueado</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-md shadow-purple-950/40 cursor-pointer"
                >
                  {editingCustomer ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Customer Profile & Purchase History */}
      {viewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-md">
                  {viewingCustomer.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{viewingCustomer.name}</h3>
                  <p className="text-xs text-slate-400">
                    Doc: {viewingCustomer.document || 'Não cadastrado'} • Cadastrado no sistema
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleOpenEdit(viewingCustomer);
                    setViewingCustomer(null);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
                <button
                  onClick={() => setViewingCustomer(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Credit Info Card */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Limite Concedido</span>
                <span className="text-base font-bold text-sky-400">
                  R$ {(viewingCustomer.creditLimit || 5000).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Saldo Devedor</span>
                <span className="text-base font-bold text-amber-400">
                  R$ {balance(viewingCustomer.id).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Disponível</span>
                <span className="text-base font-bold text-emerald-400">
                  R$ {Math.max(0, (viewingCustomer.creditLimit || 5000) - balance(viewingCustomer.id)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Score Interno</span>
                <span className="text-base font-bold text-purple-400">
                  {viewingCustomer.internalScore} pts ({viewingCustomer.scoreRating})
                </span>
              </div>
            </div>

            {/* Contact & Address Details */}
            <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-400 text-[11px] block">Telefone:</span>
                <span className="text-white font-medium">{viewingCustomer.phone || 'Não informado'}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">E-mail:</span>
                <span className="text-white font-medium">{viewingCustomer.email || 'Não informado'}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Localização:</span>
                <span className="text-white font-medium">{viewingCustomer.city || 'Curitiba'} - {viewingCustomer.state || 'PR'}</span>
              </div>
            </div>

            {/* Purchase & Payment Records Section */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-emerald-400" />
                  <span>Histórico de Títulos & Parcelas</span>
                </h4>

                <button
                  onClick={() => setIsPromiseModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-[11px] font-bold border border-purple-500/30 transition cursor-pointer"
                >
                  <Calendar className="w-3 h-3" />
                  <span>+ Registrar Promessa</span>
                </button>
              </div>

              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 overflow-hidden">
                {viewingCustomerPayments.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-xs">
                    <Clock className="w-6 h-6 mx-auto mb-1.5 opacity-40 text-slate-400" />
                    <span>Nenhum título ou parcela pendente registrado para este cliente.</span>
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-[10px] font-bold text-slate-400 uppercase sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3">Produto / Compra</th><th className="py-2.5 px-3">Parcela</th>
                          <th className="py-2.5 px-3">Vencimento</th>
                          <th className="py-2.5 px-3">Valor</th>
                          <th className="py-2.5 px-3">Status</th><th className="py-2.5 px-3">Pagamento</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {viewingCustomerPayments.map(p => (
                          <tr key={p.id} className="hover:bg-slate-800/40">
                            <td className="py-2 px-3">{p.productDescription || "Não informado"}<br/>{p.purchaseDate || "Data não informada"}</td><td className="py-2 px-3 font-medium text-white">{p.installmentNumber}/{p.installmentsCount || "?"}</td>
                            <td className="py-2 px-3 text-slate-400">{p.dueDate}</td>
                            <td className="py-2 px-3 font-semibold text-white">
                              R$ {p.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-2 px-3">
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.status === 'paid_on_time'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : p.status === 'overdue'
                                  ? 'bg-rose-500/20 text-rose-400'
                                  : 'bg-slate-800 text-slate-300'
                              }`}>
                                {!pending(p) ? 'Pago' : p.dueDate < today ? 'Vencido' : 'Pendente'}
                              </span>
                            </td>
                            <td className="py-2 px-3">{p.paidDate || (pending(p) && <button className="text-emerald-400" onClick={()=>{const d=window.prompt('Data do pagamento (AAAA-MM-DD)',today); if(d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d<=today && Number.isFinite(Date.parse(d)) && window.confirm('Confirmar quitação integral desta parcela?')) settleInstallment(p.id,d);}}>Dar baixa</button>)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Promises & Agreements Section */}
            {promises.filter(pr => pr.customerId === viewingCustomer.id).length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-400" />
                  <span>Promessas de Pagamento Acordadas</span>
                </h4>
                <div className="space-y-2">
                  {promises.filter(pr => pr.customerId === viewingCustomer.id).map(pr => (
                    <div key={pr.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white">R$ {(pr.amountPromised || pr.amount || 0).toFixed(2)}</span>
                        <span className="text-slate-400 text-[11px] ml-2">Previsto para {pr.promiseDate || pr.agreedDate}</span>
                        <p className="text-[11px] text-slate-400 mt-0.5">{pr.notes}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        pr.status === 'kept' || (pr.status as string) === 'honored'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : pr.status === 'broken'
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {pr.status === 'kept' || (pr.status as string) === 'honored' ? 'Cumprida' : pr.status === 'broken' ? 'Quebrada' : 'Aguardando'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setViewingCustomer(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Register Promise */}
      {isPromiseModalOpen && viewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Registrar Promessa de Pagamento</h3>
              <button
                onClick={() => setIsPromiseModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePromise} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cliente</label>
                <input
                  type="text"
                  disabled
                  value={viewingCustomer.name}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Valor Prometido (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={promiseAmount}
                  onChange={(e) => setPromiseAmount(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Data Prometida *</label>
                <input
                  type="date"
                  required
                  value={promiseDate}
                  onChange={(e) => setPromiseDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Observações do Acordo</label>
                <textarea
                  rows={2}
                  value={promiseNotes}
                  onChange={(e) => setPromiseNotes(e.target.value)}
                  placeholder="Ex: Cliente informou que receberá salário no 5º dia útil e fará PIX."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPromiseModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md"
                >
                  Salvar Promessa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
