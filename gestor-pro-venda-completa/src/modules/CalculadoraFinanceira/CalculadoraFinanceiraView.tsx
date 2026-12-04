import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  Percent, 
  DollarSign, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Calendar, 
  Layers, 
  FileSpreadsheet, 
  Scale, 
  ShieldCheck, 
  Zap,
  Plus,
  Trash2
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';

interface CalculadoraFinanceiraViewProps {
  onNavigateToIA?: (prefilledText: string) => void;
}

export const CalculadoraFinanceiraView: React.FC<CalculadoraFinanceiraViewProps> = ({
  onNavigateToIA,
}) => {
  const { addToast } = useGestor();

  // Active Tool Tab
  const [activeTab, setActiveTab] = useState<'juros' | 'roi' | 'vpl' | 'price'>('juros');

  // ==========================================
  // 1. JUROS COMPOSTOS STATE
  // ==========================================
  const [jcInitial, setJcInitial] = useState<string>('5000');
  const [jcMonthly, setJcMonthly] = useState<string>('500');
  const [jcRate, setJcRate] = useState<string>('1.15'); // % ao mês
  const [jcRateType, setJcRateType] = useState<'monthly' | 'yearly'>('monthly');
  const [jcPeriod, setJcPeriod] = useState<string>('24'); // meses
  const [jcPeriodType, setJcPeriodType] = useState<'months' | 'years'>('months');

  const jurosCompostosResult = useMemo(() => {
    const p0 = parseFloat(jcInitial) || 0;
    const pmt = parseFloat(jcMonthly) || 0;
    const rawRate = parseFloat(jcRate) || 0;
    const totalMonths = jcPeriodType === 'years' ? (parseInt(jcPeriod, 10) || 0) * 12 : (parseInt(jcPeriod, 10) || 0);

    const monthlyRate = jcRateType === 'yearly' ? (Math.pow(1 + rawRate / 100, 1 / 12) - 1) : rawRate / 100;

    let balance = p0;
    let totalInvested = p0;
    const evolution: { month: number; invested: number; interest: number; total: number }[] = [];

    for (let m = 1; m <= totalMonths; m++) {
      const interestEarned = balance * monthlyRate;
      balance += interestEarned + pmt;
      totalInvested += pmt;

      if (m % Math.max(1, Math.floor(totalMonths / 12)) === 0 || m === totalMonths) {
        evolution.push({
          month: m,
          invested: Math.round(totalInvested),
          interest: Math.round(balance - totalInvested),
          total: Math.round(balance),
        });
      }
    }

    const totalInterest = Math.max(0, balance - totalInvested);
    const returnPercentage = totalInvested > 0 ? (totalInterest / totalInvested) * 100 : 0;

    return {
      finalBalance: balance,
      totalInvested,
      totalInterest,
      returnPercentage,
      totalMonths,
      evolution,
    };
  }, [jcInitial, jcMonthly, jcRate, jcRateType, jcPeriod, jcPeriodType]);

  // ==========================================
  // 2. ROI (Retorno sobre Investimento) STATE
  // ==========================================
  const [roiCost, setRoiCost] = useState<string>('15000');
  const [roiRevenue, setRoiRevenue] = useState<string>('42000');
  const [roiMonths, setRoiMonths] = useState<string>('12');

  const roiResult = useMemo(() => {
    const cost = parseFloat(roiCost) || 0;
    const revenue = parseFloat(roiRevenue) || 0;
    const months = parseInt(roiMonths, 10) || 1;

    const netProfit = revenue - cost;
    const roiPercentage = cost > 0 ? (netProfit / cost) * 100 : 0;
    const monthlyNet = months > 0 ? netProfit / months : 0;
    const paybackMonths = monthlyNet > 0 ? cost / (revenue / months) : 0;

    return {
      netProfit,
      roiPercentage,
      paybackMonths,
      isPositive: netProfit >= 0,
    };
  }, [roiCost, roiRevenue, roiMonths]);

  // ==========================================
  // 3. VPL (Valor Presente Líquido / NPV) STATE
  // ==========================================
  const [vplDiscountRate, setVplDiscountRate] = useState<string>('12'); // % anual
  const [vplInitialOutlay, setVplInitialOutlay] = useState<string>('50000');
  const [vplCashFlows, setVplCashFlows] = useState<string[]>(['15000', '18000', '22000', '25000', '30000']);

  const handleAddVplFlow = () => {
    setVplCashFlows(prev => [...prev, '15000']);
  };

  const handleRemoveVplFlow = (idx: number) => {
    if (vplCashFlows.length <= 1) return;
    setVplCashFlows(prev => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateVplFlow = (idx: number, val: string) => {
    setVplCashFlows(prev => prev.map((f, i) => i === idx ? val : f));
  };

  const vplResult = useMemo(() => {
    const rate = (parseFloat(vplDiscountRate) || 0) / 100;
    const i0 = parseFloat(vplInitialOutlay) || 0;

    let presentValue = 0;
    const discountedFlows = vplCashFlows.map((flowStr, index) => {
      const year = index + 1;
      const flow = parseFloat(flowStr) || 0;
      const factor = Math.pow(1 + rate, year);
      const pv = flow / factor;
      presentValue += pv;
      return { year, flow, pv };
    });

    const npv = presentValue - i0;
    const isViable = npv >= 0;
    const profitabilityIndex = i0 > 0 ? presentValue / i0 : 0;

    return {
      npv,
      presentValue,
      discountedFlows,
      isViable,
      profitabilityIndex,
    };
  }, [vplDiscountRate, vplInitialOutlay, vplCashFlows]);

  // ==========================================
  // 4. PRICE / PARCELAMENTO COM JUROS STATE
  // ==========================================
  const [priceTotalAmount, setPriceTotalAmount] = useState<string>('12000');
  const [priceDownPayment, setPriceDownPayment] = useState<string>('2000');
  const [priceInstallments, setPriceInstallments] = useState<string>('10');
  const [priceInterestRate, setPriceInterestRate] = useState<string>('2.5'); // % ao mês

  const priceResult = useMemo(() => {
    const total = parseFloat(priceTotalAmount) || 0;
    const down = parseFloat(priceDownPayment) || 0;
    const n = parseInt(priceInstallments, 10) || 1;
    const i = (parseFloat(priceInterestRate) || 0) / 100;

    const financed = Math.max(0, total - down);

    let pmt = 0;
    if (i === 0) {
      pmt = financed / n;
    } else {
      // Formula Price: PMT = PV * ( i * (1+i)^n ) / ( (1+i)^n - 1 )
      const pow = Math.pow(1 + i, n);
      pmt = financed * ((i * pow) / (pow - 1));
    }

    const totalPaidFinanced = pmt * n;
    const totalWithDown = totalPaidFinanced + down;
    const totalInterest = Math.max(0, totalPaidFinanced - financed);

    return {
      financedAmount: financed,
      installmentAmount: pmt,
      totalPaidFinanced,
      totalWithDown,
      totalInterest,
    };
  }, [priceTotalAmount, priceDownPayment, priceInstallments, priceInterestRate]);

  // ==========================================
  // INTEGRATION TO IA TRIGGER
  // ==========================================
  const handleIntegrateWithIA = (mode: 'juros' | 'roi' | 'vpl' | 'price') => {
    let generatedPrompt = '';

    if (mode === 'juros') {
      generatedPrompt = `Lançar aplicação/investimento com capital inicial de R$ ${parseFloat(jcInitial || '0').toFixed(2)}, aporte mensal de R$ ${parseFloat(jcMonthly || '0').toFixed(2)} por ${jurosCompostosResult.totalMonths} meses com taxa de ${jcRate}% ao mês. Montante final acumulado previsto: R$ ${jurosCompostosResult.finalBalance.toFixed(2)} (Rendimento de R$ ${jurosCompostosResult.totalInterest.toFixed(2)}).`;
    } else if (mode === 'roi') {
      generatedPrompt = `Lançar projeto estratégico com receita realizada de R$ ${parseFloat(roiRevenue || '0').toFixed(2)} e investimento/custo de R$ ${parseFloat(roiCost || '0').toFixed(2)}. Lucro líquido de R$ ${roiResult.netProfit.toFixed(2)} com ROI de ${roiResult.roiPercentage.toFixed(1)}% em ${roiMonths} meses.`;
    } else if (mode === 'vpl') {
      generatedPrompt = `Lançar análise de viabilidade de investimento: aporte inicial de R$ ${parseFloat(vplInitialOutlay || '0').toFixed(2)}, taxa de desconto TMA de ${vplDiscountRate}%. VPL calculado de R$ ${vplResult.npv.toFixed(2)} com status ${vplResult.isViable ? 'VIÁVEL' : 'INVIÁVEL'} e índice de lucratividade de ${vplResult.profitabilityIndex.toFixed(2)}.`;
    } else if (mode === 'price') {
      generatedPrompt = `Venda financiada para cliente no valor de R$ ${parseFloat(priceTotalAmount || '0').toFixed(2)} com entrada de R$ ${parseFloat(priceDownPayment || '0').toFixed(2)} e ${priceInstallments}x de R$ ${priceResult.installmentAmount.toFixed(2)} (Juros de ${priceInterestRate}% a.m.). Total a receber: R$ ${priceResult.totalWithDown.toFixed(2)}.`;
    }

    if (onNavigateToIA) {
      onNavigateToIA(generatedPrompt);
      addToast('success', 'Texto Integrado à IA!', 'O resultado da simulação financeira foi preenchido na IA Lançamento.');
    } else {
      // Fallback copy to clipboard
      navigator.clipboard.writeText(generatedPrompt);
      addToast('success', 'Copiado para Área de Transferência', 'Texto gerado e pronto para colar na IA Lançamento.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Calculadora Financeira Avançada</h1>
              <p className="text-xs text-slate-400">
                Simulações de juros compostos, cálculo de ROI, Valor Presente Líquido (VPL) e amortização integrados à IA.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Calculator Mode Switcher */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          onClick={() => setActiveTab('juros')}
          className={`flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'juros'
              ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-950/50'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Juros Compostos</span>
        </button>

        <button
          onClick={() => setActiveTab('roi')}
          className={`flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'roi'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-950/50'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>Retorno sobre Inv. (ROI)</span>
        </button>

        <button
          onClick={() => setActiveTab('vpl')}
          className={`flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'vpl'
              ? 'bg-sky-600 text-white border-sky-500 shadow-lg shadow-sky-950/50'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>VPL & Viabilidade</span>
        </button>

        <button
          onClick={() => setActiveTab('price')}
          className={`flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'price'
              ? 'bg-amber-600 text-white border-amber-500 shadow-lg shadow-amber-950/50'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Amortização / Price</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: JUROS COMPOSTOS */}
      {/* ============================================================ */}
      {activeTab === 'juros' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inputs Column */}
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span>Parâmetros da Aplicação</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Capital Inicial (R$)</label>
                <input
                  type="number"
                  step="100"
                  value={jcInitial}
                  onChange={(e) => setJcInitial(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Aporte Mensal Recorrente (R$)</label>
                <input
                  type="number"
                  step="50"
                  value={jcMonthly}
                  onChange={(e) => setJcMonthly(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Taxa de Juros (%)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={jcRate}
                    onChange={(e) => setJcRate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Frequência da Taxa</label>
                  <select
                    value={jcRateType}
                    onChange={(e) => setJcRateType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="monthly">% ao Mês (a.m.)</option>
                    <option value="yearly">% ao Ano (a.a.)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Período de Tempo</label>
                  <input
                    type="number"
                    value={jcPeriod}
                    onChange={(e) => setJcPeriod(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Unidade</label>
                  <select
                    value={jcPeriodType}
                    onChange={(e) => setJcPeriodType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="months">Meses</option>
                    <option value="years">Anos</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleIntegrateWithIA('juros')}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-purple-950/50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Integrar aos Lançamentos da IA</span>
              </button>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30">
                <span className="text-slate-400 text-xs block mb-1">Montante Final Acumulado</span>
                <span className="text-xl sm:text-2xl font-bold text-purple-300">
                  R$ {jurosCompostosResult.finalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-purple-400 mt-1">Capital + Juros Totais</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 text-xs block mb-1">Total Aportado / Investido</span>
                <span className="text-xl sm:text-2xl font-bold text-white">
                  R$ {jurosCompostosResult.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">Recursos próprios aplicados</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
                <span className="text-slate-400 text-xs block mb-1">Ganho em Juros (Lucro)</span>
                <span className="text-xl sm:text-2xl font-bold text-emerald-400">
                  R$ {jurosCompostosResult.totalInterest.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-emerald-400 mt-1">+{jurosCompostosResult.returnPercentage.toFixed(1)}% de rentabilidade</p>
              </div>
            </div>

            {/* Evolution Table */}
            <div className="p-4 rounded-3xl bg-slate-900/60 border border-slate-800">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Evolução Patrimonial ao Longo do Tempo
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-[10px] font-bold text-slate-400 uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Mês</th>
                      <th className="py-2.5 px-3">Total Investido</th>
                      <th className="py-2.5 px-3">Juros Acumulados</th>
                      <th className="py-2.5 px-3 text-right">Saldo Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {jurosCompostosResult.evolution.map(row => (
                      <tr key={row.month} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 font-medium text-white">{row.month}º mês</td>
                        <td className="py-2 px-3 text-slate-300">R$ {row.invested.toLocaleString('pt-BR')}</td>
                        <td className="py-2 px-3 text-emerald-400 font-semibold">+R$ {row.interest.toLocaleString('pt-BR')}</td>
                        <td className="py-2 px-3 text-right font-bold text-purple-300">R$ {row.total.toLocaleString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: ROI (RETORNO SOBRE INVESTIMENTO) */}
      {/* ============================================================ */}
      {activeTab === 'roi' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Percent className="w-4 h-4 text-emerald-400" />
              <span>Parâmetros de Custo e Receita</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Custo Total do Investimento (R$)</label>
                <input
                  type="number"
                  step="500"
                  value={roiCost}
                  onChange={(e) => setRoiCost(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Receita Bruta Gerada (R$)</label>
                <input
                  type="number"
                  step="500"
                  value={roiRevenue}
                  onChange={(e) => setRoiRevenue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Prazo de Maturação (Meses)</label>
                <input
                  type="number"
                  value={roiMonths}
                  onChange={(e) => setRoiMonths(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleIntegrateWithIA('roi')}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Integrar aos Lançamentos da IA</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`p-4 rounded-2xl border ${
                roiResult.isPositive ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/20 border-rose-500/30'
              }`}>
                <span className="text-slate-400 text-xs block mb-1">Taxa de ROI Estimada</span>
                <span className={`text-xl sm:text-2xl font-bold ${
                  roiResult.isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {roiResult.roiPercentage > 0 ? `+${roiResult.roiPercentage.toFixed(1)}%` : `${roiResult.roiPercentage.toFixed(1)}%`}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">Multiplicador: {((parseFloat(roiRevenue) || 0) / (parseFloat(roiCost) || 1)).toFixed(2)}x</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 text-xs block mb-1">Lucro Líquido Real</span>
                <span className={`text-xl sm:text-2xl font-bold ${
                  roiResult.isPositive ? 'text-emerald-300' : 'text-rose-400'
                }`}>
                  R$ {roiResult.netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">Receita menos custos totais</p>
              </div>

              <div className="p-4 rounded-2xl bg-sky-950/20 border border-sky-500/30">
                <span className="text-slate-400 text-xs block mb-1">Payback Estimado</span>
                <span className="text-xl sm:text-2xl font-bold text-sky-400">
                  {roiResult.paybackMonths > 0 ? `${roiResult.paybackMonths.toFixed(1)} meses` : 'Imediato'}
                </span>
                <p className="text-[11px] text-sky-400 mt-1">Tempo de retorno do capital</p>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-2">
              <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
                Interpretação Executiva do Indicador
              </h4>
              <p>
                Para cada R$ 1,00 investido nesta iniciativa, o negócio obtém de volta{' '}
                <strong className="text-white">
                  R$ {((parseFloat(roiRevenue) || 0) / (parseFloat(roiCost) || 1)).toFixed(2)}
                </strong>
                , gerando um ganho limpo de{' '}
                <strong className="text-emerald-400">
                  R$ {roiResult.netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </strong>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: VPL (VALOR PRESENTE LÍQUIDO) */}
      {/* ============================================================ */}
      {activeTab === 'vpl' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Scale className="w-4 h-4 text-sky-400" />
              <span>Premissas do Fluxo Descontado</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Investimento Inicial - Ano 0 (R$)</label>
                <input
                  type="number"
                  step="1000"
                  value={vplInitialOutlay}
                  onChange={(e) => setVplInitialOutlay(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Taxa Mínima de Atratividade - TMA (% a.a.)</label>
                <input
                  type="number"
                  step="0.5"
                  value={vplDiscountRate}
                  onChange={(e) => setVplDiscountRate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-slate-300 font-semibold">Fluxos Anuais Projetados (R$)</label>
                  <button
                    type="button"
                    onClick={handleAddVplFlow}
                    className="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ Ano</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {vplCashFlows.map((flow, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400 w-12 shrink-0">Ano {idx + 1}:</span>
                      <input
                        type="number"
                        step="500"
                        value={flow}
                        onChange={(e) => handleUpdateVplFlow(idx, e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-white font-semibold text-xs focus:outline-none focus:border-sky-500"
                      />
                      {vplCashFlows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVplFlow(idx)}
                          className="p-1.5 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleIntegrateWithIA('vpl')}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-sky-950/50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Integrar aos Lançamentos da IA</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`p-4 rounded-2xl border ${
                vplResult.isViable ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/20 border-rose-500/30'
              }`}>
                <span className="text-slate-400 text-xs block mb-1">VPL (Valor Presente Líquido)</span>
                <span className={`text-xl sm:text-2xl font-bold ${
                  vplResult.isViable ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  R$ {vplResult.npv.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  {vplResult.isViable ? 'Criação de Valor ao Negócio' : 'Destruição de Valor'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 text-xs block mb-1">Parecer de Viabilidade</span>
                <span className={`text-sm font-bold inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-full ${
                  vplResult.isViable ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}>
                  {vplResult.isViable ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  {vplResult.isViable ? 'PROJETO VIÁVEL' : 'PROJETO INVIÁVEL'}
                </span>
                <p className="text-[11px] text-slate-400 mt-1.5">Critério de corte financeiro</p>
              </div>

              <div className="p-4 rounded-2xl bg-sky-950/20 border border-sky-500/30">
                <span className="text-slate-400 text-xs block mb-1">Índice de Lucratividade (IL)</span>
                <span className="text-xl sm:text-2xl font-bold text-sky-400">
                  {vplResult.profitabilityIndex.toFixed(2)}x
                </span>
                <p className="text-[11px] text-sky-400 mt-1">VP dos fluxos / Investimento</p>
              </div>
            </div>

            {/* Discounted Flows Breakdown */}
            <div className="p-4 rounded-3xl bg-slate-900/60 border border-slate-800">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Desconto dos Fluxos pelo Custo de Capital ({vplDiscountRate}% a.a.)
              </h4>
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-[10px] font-bold text-slate-400 uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Ano</th>
                    <th className="py-2.5 px-3">Fluxo Nominal Projetado</th>
                    <th className="py-2.5 px-3 text-right">Valor Presente Descontado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {vplResult.discountedFlows.map(f => (
                    <tr key={f.year} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-medium text-white">Ano {f.year}</td>
                      <td className="py-2 px-3 text-slate-300">R$ {f.flow.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                      <td className="py-2 px-3 text-right font-bold text-sky-400">R$ {f.pv.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 4: AMORTIZAÇÃO / PARCELAMENTO PRICE */}
      {/* ============================================================ */}
      {activeTab === 'price' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-amber-400" />
              <span>Simulação de Venda Financiada</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Valor Total da Venda / Bem (R$)</label>
                <input
                  type="number"
                  step="500"
                  value={priceTotalAmount}
                  onChange={(e) => setPriceTotalAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Entrada em Dinheiro / PIX (R$)</label>
                <input
                  type="number"
                  step="100"
                  value={priceDownPayment}
                  onChange={(e) => setPriceDownPayment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Parcelas (x)</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={priceInstallments}
                    onChange={(e) => setPriceInstallments(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Juros (% a.m.)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={priceInterestRate}
                    onChange={(e) => setPriceInterestRate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleIntegrateWithIA('price')}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold transition shadow-lg shadow-amber-950/50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Integrar como Venda na IA</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30">
                <span className="text-slate-400 text-xs block mb-1">Valor da Parcela Mensal</span>
                <span className="text-xl sm:text-2xl font-bold text-amber-400">
                  {priceInstallments}x de R$ {priceResult.installmentAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-amber-300 mt-1">Tabela Price / Parcela Fixa</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 text-xs block mb-1">Total a Receber a Prazo</span>
                <span className="text-xl sm:text-2xl font-bold text-white">
                  R$ {priceResult.totalWithDown.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">Entrada + Total das Parcelas</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
                <span className="text-slate-400 text-xs block mb-1">Receita Adicional de Juros</span>
                <span className="text-xl sm:text-2xl font-bold text-emerald-400">
                  +R$ {priceResult.totalInterest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <p className="text-[11px] text-emerald-400 mt-1">Margem financeira embutida</p>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-3">
              <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
                Resumo da Negociação para o Cliente
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Saldo Financiado:</span>
                  <span className="text-white font-bold">R$ {priceResult.financedAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Entrada Imediata:</span>
                  <span className="text-white font-bold">R$ {parseFloat(priceDownPayment || '0').toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <p className="text-slate-400 text-[11px] pt-1 border-t border-slate-800">
                Dica: Clique no botão <strong className="text-white">"Integrar como Venda na IA"</strong> para que a inteligência artificial já gere os boletos, títulos e registro de caixa automaticamente.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
