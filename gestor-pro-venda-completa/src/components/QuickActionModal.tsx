import React, { useState } from 'react';
import { X, ShoppingCart, DollarSign, ArrowDownRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useGestor } from '../context/GestorContext';
import { PaymentMethod } from '../types/gestor';

interface QuickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToIA: () => void;
}

export const QuickActionModal: React.FC<QuickActionModalProps> = ({ isOpen, onClose, onNavigateToIA }) => {
  const { customers, products, addCashMovement, cashSession, recordCustomerPayment, addToast } = useGestor();
  const [tab, setTab] = useState<'sale' | 'payment' | 'cash_move'>('sale');

  // Quick Sale State
  const [saleCustomer, setSaleCustomer] = useState(customers[0]?.id || '');
  const [saleProduct, setSaleProduct] = useState(products[0]?.id || '');
  const [saleQty, setSaleQty] = useState(1);
  const [saleMethod, setSaleMethod] = useState<PaymentMethod>('pix');

  // Quick Payment State
  const [payCustomer, setPayCustomer] = useState(customers[0]?.id || '');
  const [payAmount, setPayAmount] = useState(350);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('pix');

  // Quick Cash Movement
  const [moveType, setMoveType] = useState<'supply' | 'bleeding' | 'expense'>('supply');
  const [moveAmount, setMoveAmount] = useState(100);
  const [moveDesc, setMoveDesc] = useState('');

  if (!isOpen) return null;

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find(p => p.id === saleProduct);
    const cust = customers.find(c => c.id === saleCustomer);
    if (!prod) return;

    const total = prod.salePrice * saleQty;

    if (cashSession && cashSession.status === 'open') {
      addCashMovement('sale_inflow', `Venda Rápida: ${saleQty}x ${prod.name} (${cust?.name || 'Balcão'})`, saleMethod, total);
    }

    addToast('success', 'Venda Registrada', `Total: R$ ${total.toFixed(2)} via ${saleMethod.toUpperCase()}`);
    onClose();
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === payCustomer);
    if (!cust) return;

    recordCustomerPayment({
      customerId: cust.id,
      installmentNumber: 1,
      dueDate: new Date().toISOString().split('T')[0],
      paidDate: new Date().toISOString().split('T')[0],
      amount: payAmount,
      status: 'paid_on_time',
      daysOverdue: 0,
    });

    if (cashSession && cashSession.status === 'open') {
      addCashMovement('collection_inflow', `Recebimento de ${cust.name}`, payMethod, payAmount);
    }

    addToast('success', 'Recebimento Registrado', `R$ ${payAmount.toFixed(2)} baixado para ${cust.name}`);
    onClose();
  };

  const handleCashMoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashSession || cashSession.status !== 'open') {
      addToast('error', 'Caixa Fechado', 'Abra o caixa antes de realizar movimentações.');
      return;
    }

    const desc = moveDesc || (moveType === 'supply' ? 'Suprimento de troco' : moveType === 'bleeding' ? 'Sangria para cofre' : 'Despesa miúda');
    const amount = moveType === 'bleeding' || moveType === 'expense' ? -Math.abs(moveAmount) : Math.abs(moveAmount);

    addCashMovement(moveType, desc, 'money', amount);
    addToast('success', 'Movimentação Efetuada', `${desc}: R$ ${Math.abs(amount).toFixed(2)}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl text-slate-100 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white">Lançamento Rápido</h2>
            <p className="text-xs text-slate-400">Atalho para operações do dia a dia</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* IA Smart Launch Banner */}
        <div className="p-3 bg-purple-950/40 border-b border-purple-800/40 flex items-center justify-between">
          <div className="text-xs">
            <span className="font-bold text-purple-300">Prefere digitar tudo de uma vez?</span>
            <p className="text-[11px] text-purple-200/70">A IA interpreta textos como "João TV 15x350".</p>
          </div>
          <button
            onClick={() => { onClose(); onNavigateToIA(); }}
            className="px-2.5 py-1 text-xs font-bold rounded-lg bg-purple-600 hover:bg-purple-500 text-white shadow-sm transition"
          >
            Usar IA
          </button>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 p-1">
          <button
            onClick={() => setTab('sale')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
              tab === 'sale' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Venda Balcão
          </button>
          <button
            onClick={() => setTab('payment')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
              tab === 'payment' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Recebimento
          </button>
          <button
            onClick={() => setTab('cash_move')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
              tab === 'cash_move' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sangria / Suprimento
          </button>
        </div>

        {/* Form Tab 1: Sale */}
        {tab === 'sale' && (
          customers.length === 0 || products.length === 0 ? (
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Planilha Zerada</p>
                <p className="text-xs text-slate-400 mt-1">
                  {customers.length === 0 && products.length === 0
                    ? 'Nenhum cliente ou produto cadastrado ainda. Use a IA de Lançamento Inteligente para cadastrar em segundos!'
                    : customers.length === 0
                    ? 'Cadastre ao menos 1 cliente no Histórico de Crédito ou lance pela IA.'
                    : 'Cadastre ao menos 1 produto no Leitor de Barras ou lance pelo módulo de IA.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { onClose(); onNavigateToIA(); }}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white transition shadow-md cursor-pointer"
              >
                Cadastrar via IA Lançamento Inteligente
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaleSubmit} className="p-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Cliente</label>
                <select
                  value={saleCustomer || customers[0]?.id || ''}
                  onChange={(e) => setSaleCustomer(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.document})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Produto</label>
                <select
                  value={saleProduct || products[0]?.id || ''}
                  onChange={(e) => setSaleProduct(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} - R$ {p.salePrice.toFixed(2)} (Estoque: {p.stockCurrent})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Quantidade</label>
                  <input
                    type="number"
                    min="1"
                    value={saleQty}
                    onChange={(e) => setSaleQty(parseInt(e.target.value, 10) || 1)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Forma de Pagamento</label>
                  <select
                    value={saleMethod}
                    onChange={(e) => setSaleMethod(e.target.value as PaymentMethod)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    <option value="pix">PIX</option>
                    <option value="money">Dinheiro Físico</option>
                    <option value="credit_card">Cartão de Crédito</option>
                    <option value="debit_card">Cartão de Débito</option>
                    <option value="bank_transfer">Transferência</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white transition shadow-md cursor-pointer"
              >
                Confirmar Venda Rápida
              </button>
            </form>
          )
        )}

        {/* Form Tab 2: Payment */}
        {tab === 'payment' && (
          customers.length === 0 ? (
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center mx-auto text-sky-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Sem Clientes Cadastrados</p>
                <p className="text-xs text-slate-400 mt-1">
                  Cadastre clientes primeiro para lançar recebimentos e baixar carnês.
                </p>
              </div>
              <button
                type="button"
                onClick={() => { onClose(); onNavigateToIA(); }}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-xs text-white transition shadow-md cursor-pointer"
              >
                Lançar Recebimento via IA
              </button>
            </div>
          ) : (
            <form onSubmit={handlePaymentSubmit} className="p-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Cliente que está pagando</label>
                <select
                  value={payCustomer || customers[0]?.id || ''}
                  onChange={(e) => setPayCustomer(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Valor Pago (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Meio de Pagamento</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    <option value="pix">PIX</option>
                    <option value="money">Dinheiro</option>
                    <option value="bank_transfer">Transferência</option>
                    <option value="credit_card">Cartão</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-xs text-white transition shadow-md cursor-pointer"
              >
                Baixar Recebimento
              </button>
            </form>
          )
        )}

        {/* Form Tab 3: Cash Movement */}
        {tab === 'cash_move' && (
          <form onSubmit={handleCashMoveSubmit} className="p-4 space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMoveType('supply')}
                className={`py-2 text-xs font-semibold rounded-xl border text-center transition ${
                  moveType === 'supply' ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Suprimento (+)
              </button>
              <button
                type="button"
                onClick={() => setMoveType('bleeding')}
                className={`py-2 text-xs font-semibold rounded-xl border text-center transition ${
                  moveType === 'bleeding' ? 'bg-rose-950/80 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Sangria (-)
              </button>
              <button
                type="button"
                onClick={() => setMoveType('expense')}
                className={`py-2 text-xs font-semibold rounded-xl border text-center transition ${
                  moveType === 'expense' ? 'bg-amber-950/80 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'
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
                value={moveAmount}
                onChange={(e) => setMoveAmount(parseFloat(e.target.value) || 0)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Motivo / Justificativa</label>
              <input
                type="text"
                value={moveDesc}
                onChange={(e) => setMoveDesc(e.target.value)}
                placeholder="Ex: Troco inicial para notas miúdas / Retirada p/ cofre"
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 font-bold text-xs text-white transition shadow-md"
            >
              Registrar Movimentação de Caixa
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
