import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Users, 
  Calendar, 
  Filter, 
  Download, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  Trophy, 
  DollarSign, 
  ShieldAlert, 
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  PieChart as PieIcon,
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  RadarChart, 
  Radar, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ComposedChart,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { useGestor } from '../../context/GestorContext';
import { EmployeeMetric, CommercialGoal } from '../../types/gestor';
import { jsPDF } from 'jspdf';

export type DashboardPeriod = 'today' | 'this_week' | 'this_month' | 'quarter' | 'year' | 'custom';

export const DashboardsAnaliticosView: React.FC = () => {
  const { employees, goals, cashSession, pastCashSessions, paymentRecords, companySettings, addToast } = useGestor();

  // Filter States
  const [period, setPeriod] = useState<DashboardPeriod>('this_month');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  const [customStartDate, setCustomStartDate] = useState<string>('2026-11-01');
  const [customEndDate, setCustomEndDate] = useState<string>('2026-11-30');
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'collections' | 'radar'>('overview');

  // Simulation Mode (allows testing visual charts when database is fresh/zerada)
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  const [simulationPace, setSimulationPace] = useState<number>(78); // 78% of target

  // Period multiplier to adapt monthly targets to period scope
  const periodMultiplier = useMemo(() => {
    switch (period) {
      case 'today':
        return 1 / 22; // 1 business day of ~22
      case 'this_week':
        return 5 / 22; // 1 business week
      case 'this_month':
        return 1.0;
      case 'quarter':
        return 3.0;
      case 'year':
        return 12.0;
      case 'custom': {
        const start = new Date(customStartDate);
        const end = new Date(customEndDate);
        const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        return Math.max(0.1, diffDays / 30);
      }
      default:
        return 1.0;
    }
  }, [period, customStartDate, customEndDate]);

  const periodLabel = useMemo(() => {
    switch (period) {
      case 'today': return 'Hoje (Diário)';
      case 'this_week': return 'Esta Semana (Últimos 7 dias)';
      case 'this_month': return 'Este Mês (Novembro/2026)';
      case 'quarter': return 'Último Trimestre (90 dias)';
      case 'year': return 'Ano Vigente (2026)';
      case 'custom': return `Personalizado (${customStartDate} a ${customEndDate})`;
      default: return 'Período Atual';
    }
  }, [period, customStartDate, customEndDate]);

  // Compute actual vs simulated employees metrics
  const activeEmployees: EmployeeMetric[] = useMemo(() => {
    return employees.map((emp, idx) => {
      if (!isSimulated) {
        return {
          ...emp,
          salesTarget: Math.round(emp.salesTarget * periodMultiplier),
          collectionsTarget: Math.round(emp.collectionsTarget * periodMultiplier),
        };
      }

      // In simulation mode, generate realistic distribution based on employee seniority
      const weights = [1.25, 1.05, 0.90, 0.70];
      const weight = weights[idx % weights.length] || 0.85;
      const targetSales = Math.round(emp.salesTarget * periodMultiplier);
      const targetCollections = Math.round(emp.collectionsTarget * periodMultiplier);
      const simulatedSales = Math.round(targetSales * (simulationPace / 100) * weight);
      const simulatedCollections = Math.round(targetCollections * (simulationPace / 100) * (weight * 0.95));

      return {
        ...emp,
        salesTarget: targetSales,
        collectionsTarget: targetCollections,
        salesTotal: simulatedSales,
        salesCount: Math.max(1, Math.round(simulatedSales / 2200)),
        collectionsTotal: simulatedCollections,
        collectionsCount: Math.max(1, Math.round(simulatedCollections / 350)),
        dunningAttemptsCount: Math.round(18 * weight),
        tasksCompleted: Math.round(24 * weight),
        points: Math.round(simulatedSales / 100 + simulatedCollections / 50),
      };
    });
  }, [employees, isSimulated, simulationPace, periodMultiplier]);

  // Filtered employees if an individual is selected
  const displayedEmployees = useMemo(() => {
    if (selectedEmployeeId === 'all') return activeEmployees;
    return activeEmployees.filter(e => e.id === selectedEmployeeId);
  }, [activeEmployees, selectedEmployeeId]);

  // Aggregate Totals
  const totalSalesTarget = useMemo(() => activeEmployees.reduce((sum, e) => sum + e.salesTarget, 0), [activeEmployees]);
  const totalSalesRealized = useMemo(() => activeEmployees.reduce((sum, e) => sum + e.salesTotal, 0), [activeEmployees]);
  const salesAttainmentRate = totalSalesTarget > 0 ? Math.round((totalSalesRealized / totalSalesTarget) * 100) : 0;

  const totalCollectionsTarget = useMemo(() => activeEmployees.reduce((sum, e) => sum + e.collectionsTarget, 0), [activeEmployees]);
  const totalCollectionsRealized = useMemo(() => activeEmployees.reduce((sum, e) => sum + e.collectionsTotal, 0), [activeEmployees]);
  const collectionsAttainmentRate = totalCollectionsTarget > 0 ? Math.round((totalCollectionsRealized / totalCollectionsTarget) * 100) : 0;

  const totalTasksCompleted = useMemo(() => activeEmployees.reduce((sum, e) => sum + e.tasksCompleted, 0), [activeEmployees]);
  const totalDunningAttempts = useMemo(() => activeEmployees.reduce((sum, e) => sum + e.dunningAttemptsCount, 0), [activeEmployees]);

  // Check if database is completely zeroed out
  const isDataCleanZero = totalSalesRealized === 0 && totalCollectionsRealized === 0 && !isSimulated;

  // 1. Data for Commercial Goals vs Actual Performance (BarChart)
  const goalsVsActualData = useMemo(() => {
    return goals.map(goal => {
      const isPercentage = goal.unit === 'percentage';
      const targetVal = isPercentage ? goal.targetValue : Math.round(goal.targetValue * periodMultiplier);
      
      let actualVal = 0;
      let projectedVal = 0;

      if (goal.type === 'revenue') {
        actualVal = totalSalesRealized;
        projectedVal = Math.round(actualVal * 1.18);
      } else if (goal.type === 'cash_collection') {
        actualVal = totalCollectionsRealized;
        projectedVal = Math.round(actualVal * 1.12);
      } else if (goal.type === 'net_profit') {
        actualVal = Math.round(totalSalesRealized * 0.28);
        projectedVal = Math.round(actualVal * 1.15);
      } else if (goal.type === 'delinquency_reduction') {
        actualVal = isSimulated ? 4.8 : (goal.currentValue || 5.2);
        projectedVal = 4.2;
      } else {
        // debt recovery
        actualVal = Math.round(totalCollectionsRealized * 0.35);
        projectedVal = Math.round(actualVal * 1.25);
      }

      const attainment = targetVal > 0 
        ? (goal.type === 'delinquency_reduction' 
            ? Math.round((targetVal / (actualVal || 1)) * 100) 
            : Math.round((actualVal / targetVal) * 100))
        : 0;

      return {
        id: goal.id,
        nome: goal.title.split(' ')[0] + ' ' + (goal.title.split(' ')[1] || ''),
        title: goal.title,
        unit: goal.unit,
        meta: targetVal,
        realizado: actualVal,
        projecao: projectedVal,
        atingimento: attainment,
      };
    });
  }, [goals, periodMultiplier, totalSalesRealized, totalCollectionsRealized, isSimulated]);

  // 2. Data for Employee Performance vs Target (ComposedChart)
  const employeePerformanceData = useMemo(() => {
    return activeEmployees.map(emp => {
      const attainment = emp.salesTarget > 0 ? Math.round((emp.salesTotal / emp.salesTarget) * 100) : 0;
      return {
        id: emp.id,
        name: emp.name.split(' ')[0], // First name for compact axis
        fullName: emp.name,
        cargo: emp.role,
        vendasRealizadas: emp.salesTotal,
        metaVendas: emp.salesTarget,
        recebimentos: emp.collectionsTotal,
        metaRecebimentos: emp.collectionsTarget,
        atingimentoVendas: attainment,
        tarefas: emp.tasksCompleted,
        cobrancas: emp.dunningAttemptsCount,
      };
    });
  }, [activeEmployees]);

  // 3. Time Series Data: Ideal Pacing vs Actual Trajectory
  const timelineData = useMemo(() => {
    const steps = period === 'today' ? 8 : period === 'this_week' ? 7 : period === 'quarter' ? 12 : 15;
    const result = [];
    
    const dailyTargetStep = totalSalesTarget / steps;
    let accumulatedActual = 0;
    
    // Growth curve shape
    for (let i = 1; i <= steps; i++) {
      const label = period === 'today' 
        ? `${8 + i}h` 
        : period === 'this_week' 
        ? `Dia ${i}` 
        : period === 'quarter' 
        ? `Sem ${i}` 
        : `D+${i * 2}`;

      const idealPacing = Math.round(dailyTargetStep * i);

      if (isDataCleanZero) {
        result.push({
          label,
          ritmoIdeal: idealPacing,
          realizadoAcumulado: 0,
          projecaoLinear: 0,
        });
      } else {
        // Curve with slight realistic variance
        const variance = Math.sin(i * 0.8) * 0.15 + 0.95;
        const incremental = (totalSalesRealized / steps) * variance;
        accumulatedActual += incremental;
        const currentActual = Math.min(totalSalesRealized, Math.round(accumulatedActual));
        
        // Projection continues to month end
        const projected = Math.round(currentActual * (1 + ((steps - i) / steps) * 0.4));

        result.push({
          label,
          ritmoIdeal: idealPacing,
          realizadoAcumulado: i <= Math.ceil(steps * 0.7) ? currentActual : null,
          projecaoLinear: projected,
        });
      }
    }
    return result;
  }, [period, totalSalesTarget, totalSalesRealized, isDataCleanZero]);

  // 4. Data for Team Share (PieChart)
  const pieColors = ['#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#6366f1'];
  const teamShareData = useMemo(() => {
    if (isDataCleanZero) {
      return activeEmployees.map((emp) => ({
        name: emp.name,
        value: 1, // equal slice to show structure
        isPlaceholder: true,
        realValue: 0,
      }));
    }
    return activeEmployees
      .filter(e => e.salesTotal > 0)
      .map(e => ({
        name: e.name,
        value: e.salesTotal,
        isPlaceholder: false,
        realValue: e.salesTotal,
      }));
  }, [activeEmployees, isDataCleanZero]);

  // 5. Radar Chart: Team Multi-dimensional Skills
  const radarData = useMemo(() => {
    const focusEmp = selectedEmployeeId !== 'all' 
      ? activeEmployees.find(e => e.id === selectedEmployeeId) 
      : null;

    const baseAttain = focusEmp 
      ? (focusEmp.salesTarget > 0 ? (focusEmp.salesTotal / focusEmp.salesTarget) * 100 : 0)
      : salesAttainmentRate;

    const collectAttain = focusEmp
      ? (focusEmp.collectionsTarget > 0 ? (focusEmp.collectionsTotal / focusEmp.collectionsTarget) * 100 : 0)
      : collectionsAttainmentRate;

    const taskScore = focusEmp
      ? Math.min(100, Math.round((focusEmp.tasksCompleted / 25) * 100))
      : Math.min(100, Math.round((totalTasksCompleted / (activeEmployees.length * 25)) * 100));

    const dunningScore = focusEmp
      ? Math.min(100, Math.round((focusEmp.dunningAttemptsCount / 20) * 100))
      : Math.min(100, Math.round((totalDunningAttempts / (activeEmployees.length * 20)) * 100));

    return [
      { subject: 'Volume Vendas', benchmark: 100, equipe: Math.min(130, Math.round(baseAttain)) },
      { subject: 'Recebimentos', benchmark: 100, equipe: Math.min(130, Math.round(collectAttain)) },
      { subject: 'Cobranças Feitas', benchmark: 100, equipe: Math.min(130, dunningScore) },
      { subject: 'Tarefas em Dia', benchmark: 100, equipe: Math.min(130, taskScore) },
      { subject: 'Pontualidade', benchmark: 100, equipe: isSimulated ? 94 : 85 },
    ];
  }, [selectedEmployeeId, activeEmployees, salesAttainmentRate, collectionsAttainmentRate, totalTasksCompleted, totalDunningAttempts, isSimulated]);

  // Export Dashboard Summary as PDF
  const handleExportReport = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 14;
      let y = 18;

      // Header Banner (Slate 900)
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 28, 'F');

      // Company Name & App Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(255, 255, 255);
      doc.text(companySettings?.tradeName || 'GESTOR PRO', margin, 11);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      const companySubtitle = companySettings?.corporateName 
        ? `${companySettings.corporateName} • CNPJ: ${companySettings.documentCnpj || 'Não informado'}`
        : 'Sistema de Gestão Financeira, Metas e Desempenho';
      doc.text(companySubtitle, margin, 17);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(52, 211, 153);
      doc.text('RELATÓRIO DE METAS & DESEMPENHO', pageWidth - margin, 11, { align: 'right' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(203, 213, 225);
      doc.text(`Emissão: ${new Date().toLocaleString('pt-BR')}`, pageWidth - margin, 17, { align: 'right' });

      y = 35;

      // Filter & Context Info Bar
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(margin, y, pageWidth - (margin * 2), 11, 2, 2, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(`Período: ${periodLabel}`, margin + 4, y + 7.5);
      
      const filterColab = selectedEmployeeId === 'all' 
        ? 'Todos os Colaboradores' 
        : (activeEmployees.find(e => e.id === selectedEmployeeId)?.name || 'Colaborador Selecionado');
      doc.setFont('helvetica', 'normal');
      doc.text(`Colaborador: ${filterColab} | Modo Simulado: ${isSimulated ? `Ativado (${simulationPace}%)` : 'Desativado (Base Real)'}`, margin + 82, y + 7.5);

      y += 18;

      // Section: Resumo Executivo (KPIs)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('1. Resumo Executivo das Metas & Desempenho', margin, y);
      y += 5;

      // 4 Metric Boxes
      const boxWidth = (pageWidth - (margin * 2) - 9) / 4;
      const boxHeight = 22;

      const kpis = [
        { label: 'VENDAS REALIZADAS', val: `R$ ${totalSalesRealized.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, sub: `Meta: R$ ${totalSalesTarget.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`, rate: `${salesAttainmentRate}%` },
        { label: 'RECEBIMENTOS', val: `R$ ${totalCollectionsRealized.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, sub: `Meta: R$ ${totalCollectionsTarget.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`, rate: `${collectionsAttainmentRate}%` },
        { label: 'AÇÕES DE COBRANÇA', val: `${totalDunningAttempts} ações`, sub: 'Atividades registradas', rate: 'Normal' },
        { label: 'TAREFAS CONCLUÍDAS', val: `${totalTasksCompleted} tarefas`, sub: 'Cumprimento de rotina', rate: '100%' },
      ];

      kpis.forEach((kpi, idx) => {
        const bx = margin + (idx * (boxWidth + 3));
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(bx, y, boxWidth, boxHeight, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(kpi.label, bx + 3, y + 5);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text(kpi.val, bx + 3, y + 12);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(kpi.sub, bx + 3, y + 18);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(16, 185, 129);
        doc.text(kpi.rate, bx + boxWidth - 3, y + 12, { align: 'right' });
      });

      y += boxHeight + 9;

      // Section: Tabela de Desempenho por Colaborador
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('2. Desempenho Individual da Equipe', margin, y);
      y += 4.5;

      // Table Header
      doc.setFillColor(30, 41, 59);
      doc.rect(margin, y, pageWidth - (margin * 2), 6.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text('Colaborador', margin + 3, y + 4.5);
      doc.text('Função', margin + 45, y + 4.5);
      doc.text('Vendas Realiz.', margin + 78, y + 4.5);
      doc.text('Meta Vendas', margin + 108, y + 4.5);
      doc.text('% Atingimento', margin + 138, y + 4.5);
      doc.text('Recebimentos', margin + 163, y + 4.5);
      y += 6.5;

      // Table Rows
      activeEmployees.forEach((emp, index) => {
        const rowBg = index % 2 === 0 ? 255 : 248;
        doc.setFillColor(rowBg, rowBg, rowBg);
        doc.rect(margin, y, pageWidth - (margin * 2), 6, 'F');

        const rate = emp.salesTarget > 0 ? Math.round((emp.salesTotal / emp.salesTarget) * 100) : 0;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(30, 41, 59);
        doc.text(emp.name, margin + 3, y + 4.2);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(emp.role, margin + 45, y + 4.2);

        doc.setTextColor(15, 23, 42);
        doc.text(`R$ ${emp.salesTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, margin + 78, y + 4.2);
        doc.text(`R$ ${emp.salesTarget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, margin + 108, y + 4.2);

        doc.setFont('helvetica', 'bold');
        if (rate >= 100) {
          doc.setTextColor(16, 185, 129);
        } else if (rate >= 70) {
          doc.setTextColor(217, 119, 6);
        } else {
          doc.setTextColor(225, 29, 72);
        }
        doc.text(`${rate}%`, margin + 138, y + 4.2);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(`R$ ${emp.collectionsTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, margin + 163, y + 4.2);

        y += 6;
      });

      y += 7;

      // Section: Metas Comerciais Globais
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('3. Metas Comerciais Globais & Indicadores', margin, y);
      y += 4.5;

      // Table Header
      doc.setFillColor(30, 41, 59);
      doc.rect(margin, y, pageWidth - (margin * 2), 6.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text('Indicador / Objetivo', margin + 3, y + 4.5);
      doc.text('Categoria', margin + 72, y + 4.5);
      doc.text('Alvo da Meta', margin + 106, y + 4.5);
      doc.text('Realizado Atual', margin + 136, y + 4.5);
      doc.text('Atingimento', margin + 166, y + 4.5);
      y += 6.5;

      goalsVsActualData.forEach((g, index) => {
        const rowBg = index % 2 === 0 ? 255 : 248;
        doc.setFillColor(rowBg, rowBg, rowBg);
        doc.rect(margin, y, pageWidth - (margin * 2), 6, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(30, 41, 59);
        doc.text(g.title, margin + 3, y + 4.2);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(g.unit === 'percentage' ? 'PERCENTUAL' : 'FINANCEIRO', margin + 72, y + 4.2);

        const metaStr = g.unit === 'percentage' ? `${g.meta}%` : `R$ ${g.meta.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
        const realStr = g.unit === 'percentage' ? `${g.realizado}%` : `R$ ${g.realizado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
        
        doc.setTextColor(15, 23, 42);
        doc.text(metaStr, margin + 106, y + 4.2);
        doc.text(realStr, margin + 136, y + 4.2);

        doc.setFont('helvetica', 'bold');
        if (g.atingimento >= 100) {
          doc.setTextColor(16, 185, 129);
        } else if (g.atingimento >= 70) {
          doc.setTextColor(217, 119, 6);
        } else {
          doc.setTextColor(225, 29, 72);
        }
        doc.text(`${g.atingimento}%`, margin + 166, y + 4.2);

        y += 6;
      });

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, 284, pageWidth - margin, 284);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text('Gestor Pro • Relatório Analítico de Metas & Desempenho • Documento Gerencial', margin, 289);
        doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, 289, { align: 'right' });
      }

      doc.save(`relatorio-metas-desempenho-${new Date().toISOString().split('T')[0]}.pdf`);
      addToast('success', 'Relatório PDF Gerado!', 'O arquivo PDF com as métricas de metas e desempenho foi baixado com sucesso.');
    } catch (err: any) {
      console.error('Erro ao gerar PDF:', err);
      addToast('error', 'Falha ao Exportar PDF', 'Ocorreu um erro na geração do arquivo PDF.');
    }
  };

  // Custom Dark Tooltip formatter for currency
  const CurrencyTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur-md text-xs space-y-1.5 z-50">
          <p className="font-bold text-white border-b border-slate-800 pb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-mono font-bold text-white">
                {typeof entry.value === 'number'
                  ? entry.name.toLowerCase().includes('%') || entry.name.toLowerCase().includes('atingimento')
                    ? `${entry.value}%`
                    : `R$ ${entry.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Executive Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-600 flex items-center justify-center text-white shadow-md shadow-emerald-950/40">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Dashboards Analíticos</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Visualização gráfica em tempo real das Metas Comerciais comparadas ao Desempenho Real da equipe (Powered by Recharts).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Simulation Toggle */}
          <button
            onClick={() => {
              setIsSimulated(prev => !prev);
              addToast('info', isSimulated ? 'Modo Real Ativado' : 'Modo Simulação Ativado', 
                isSimulated ? 'Exibindo dados reais do banco.' : 'Exibindo projeções de cenário analítico.');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
              isSimulated 
                ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-950/50' 
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isSimulated ? 'Simulação Ativa' : 'Simular Projeção'}</span>
          </button>

          {/* Export Report */}
          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Exportar Relatório</span>
          </button>
        </div>
      </div>

      {/* Zeroed Database Notice (With One-Click Simulation) */}
      {isDataCleanZero && (
        <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-amber-300 block font-bold">Planilha de Desempenho Zerada</strong>
              <span className="text-amber-200/80">
                A base está limpa conforme sua solicitação. Registre vendas pela IA Lançamento ou ative o botão "Simular Projeção" para visualizar gráficos preenchidos.
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsSimulated(true)}
            className="px-3 py-1.5 rounded-xl font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition cursor-pointer shrink-0"
          >
            Ativar Simulação de Metas
          </button>
        </div>
      )}

      {/* Simulation Pace Controls (Only shown when simulated) */}
      {isSimulated && (
        <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-800/50 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <div>
              <span className="text-white font-bold block">Ajuste de Ritmo de Simulação:</span>
              <span className="text-slate-400">Altere o percentual de atingimento para recalcular todos os gráficos instantaneamente.</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input 
              type="range" 
              min="20" 
              max="150" 
              value={simulationPace}
              onChange={(e) => setSimulationPace(parseInt(e.target.value, 10))}
              className="w-32 accent-purple-500 cursor-pointer"
            />
            <span className="font-mono font-bold text-purple-300 w-12 text-right">{simulationPace}%</span>
            <div className="flex gap-1">
              {[50, 75, 100, 120].map(val => (
                <button
                  key={val}
                  onClick={() => setSimulationPace(val)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    simulationPace === val ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filter Control Bar: Period & Member */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Period Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 px-2 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-sky-400" /> Período:
            </span>
            <button
              onClick={() => setPeriod('today')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                period === 'today' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Hoje
            </button>
            <button
              onClick={() => setPeriod('this_week')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                period === 'this_week' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Semana
            </button>
            <button
              onClick={() => setPeriod('this_month')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                period === 'this_month' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mês
            </button>
            <button
              onClick={() => setPeriod('quarter')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                period === 'quarter' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Trimestre
            </button>
            <button
              onClick={() => setPeriod('year')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                period === 'year' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Ano
            </button>
            <button
              onClick={() => setPeriod('custom')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                period === 'custom' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Personalizado
            </button>
          </div>

          {/* Member Filter Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              Filtrar Colaborador:
            </span>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="text-xs bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-white focus:outline-hidden focus:border-sky-500 font-medium"
            >
              <option value="all">Equipe Completa (Consolidado)</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
              ))}
            </select>
          </div>

        </div>

        {/* Custom Date Range Picker */}
        {period === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/80 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Data Inicial:</span>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-white text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Data Final:</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-white text-xs"
              />
            </div>
            <span className="text-sky-400 font-mono text-[11px]">
              Multiplicador de Meta aplicado: {periodMultiplier.toFixed(2)}x
            </span>
          </div>
        )}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Vendas vs Meta */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Vendas Realizadas
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
              salesAttainmentRate >= 100 ? 'bg-emerald-950 text-emerald-300' : salesAttainmentRate >= 70 ? 'bg-sky-950 text-sky-300' : 'bg-rose-950 text-rose-300'
            }`}>
              {salesAttainmentRate}% da Meta
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <strong className="text-xl font-black text-white font-mono">
              R$ {totalSalesRealized.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </strong>
          </div>

          <div className="space-y-1">
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  salesAttainmentRate >= 100 ? 'bg-purple-500' : salesAttainmentRate >= 70 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, salesAttainmentRate)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 flex justify-between font-mono">
              <span>Meta: R$ {totalSalesTarget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span>Gap: R$ {Math.max(0, totalSalesTarget - totalSalesRealized).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </p>
          </div>
        </div>

        {/* Card 2: Recebimentos vs Meta */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-sky-400" /> Recebimentos em Caixa
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
              collectionsAttainmentRate >= 100 ? 'bg-emerald-950 text-emerald-300' : 'bg-sky-950 text-sky-300'
            }`}>
              {collectionsAttainmentRate}% da Meta
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <strong className="text-xl font-black text-white font-mono">
              R$ {totalCollectionsRealized.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </strong>
          </div>

          <div className="space-y-1">
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-sky-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, collectionsAttainmentRate)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 flex justify-between font-mono">
              <span>Meta: R$ {totalCollectionsTarget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span>Gap: R$ {Math.max(0, totalCollectionsTarget - totalCollectionsRealized).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </p>
          </div>
        </div>

        {/* Card 3: Produtividade Operacional */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-purple-400" /> Cobranças & Tarefas
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 font-mono">
              {totalDunningAttempts + totalTasksCompleted} ações
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <span className="text-[10px] text-slate-400 block">Cobranças Feitas</span>
              <strong className="text-base font-bold text-white font-mono">{totalDunningAttempts}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Tarefas Fechadas</span>
              <strong className="text-base font-bold text-emerald-400 font-mono">{totalTasksCompleted}</strong>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
            Média por membro: {Math.round((totalDunningAttempts + totalTasksCompleted) / (activeEmployees.length || 1))} ações
          </p>
        </div>

        {/* Card 4: Colaborador Destaque */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> Destaque do Período
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-300">
              1º Lugar
            </span>
          </div>

          {activeEmployees.length > 0 ? (
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xs font-bold text-amber-400">
                  {activeEmployees[0].name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white truncate max-w-[130px]">{activeEmployees[0].name}</h4>
                  <p className="text-[10px] text-slate-400">{activeEmployees[0].role}</p>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs pt-2 mt-2 border-t border-slate-800 font-mono">
                <span className="text-slate-400">Vendas:</span>
                <span className="text-emerald-400 font-bold">R$ {activeEmployees[0].salesTotal.toFixed(2)}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Nenhum colaborador registrado.</p>
          )}
        </div>

      </div>

      {/* Navigation Sub-Tabs for Chart Focus */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-2.5 px-3 text-xs font-bold transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
            activeTab === 'overview'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Visão Comparativa Geral</span>
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-2.5 px-3 text-xs font-bold transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
            activeTab === 'sales'
              ? 'border-sky-500 text-sky-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Desempenho por Colaborador</span>
        </button>

        <button
          onClick={() => setActiveTab('collections')}
          className={`pb-2.5 px-3 text-xs font-bold transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
            activeTab === 'collections'
              ? 'border-purple-500 text-purple-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Evolução & Ritmo Temporal</span>
        </button>

        <button
          onClick={() => setActiveTab('radar')}
          className={`pb-2.5 px-3 text-xs font-bold transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
            activeTab === 'radar'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <PieIcon className="w-3.5 h-3.5" />
          <span>Share & Radar de Competências</span>
        </button>
      </div>

      {/* Main Charts Area */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Chart 1: Metas Comerciais Globais vs Desempenho Real (8 cols) */}
          <div className="lg:col-span-8 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-emerald-400" />
                  Metas Comerciais da Empresa vs Realizado
                </h3>
                <p className="text-xs text-slate-400">Comparativo direto em R$ de cada meta estratégica para {periodLabel}</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> Meta Estabelecida</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Realizado Efetivo</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-purple-500" /> Projeção</span>
              </div>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={goalsVsActualData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="nome" 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    tickLine={false}
                    tickFormatter={(val) => `R$${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<CurrencyTooltip />} />
                  <Bar dataKey="meta" name="Meta Estabelecida" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="realizado" name="Realizado Efetivo" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="projecao" name="Projeção Fim de Período" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Share de Vendas da Equipe (4 cols) */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <PieIcon className="w-4 h-4 text-purple-400" />
                Participação no Faturamento
              </h3>
              <p className="text-xs text-slate-400">Share individual de cada colaborador</p>
            </div>

            <div className="h-56 w-full flex-1 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={teamShareData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {teamShareData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, _name: any, item: any) => [
                      item.payload.isPlaceholder ? 'R$ 0,00' : `R$ ${Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                      item.payload.name
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Compact Legend */}
            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-800 text-[11px]">
              {activeEmployees.slice(0, 4).map((emp, i) => (
                <div key={emp.id} className="flex items-center gap-1.5 text-slate-300 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: pieColors[i % pieColors.length] }} />
                  <span className="truncate">{emp.name.split(' ')[0]}:</span>
                  <strong className="text-white font-mono">
                    {totalSalesRealized > 0 ? Math.round((emp.salesTotal / totalSalesRealized) * 100) : 0}%
                  </strong>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Tab: Sales by Employee */}
      {activeTab === 'sales' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-sky-400" />
                Vendas Realizadas vs Meta Individual por Colaborador
              </h3>
              <p className="text-xs text-slate-400">Barras mostram vendas realizadas e linha pontilhada indica a meta estipulada</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-3 bg-emerald-500 rounded" /> Vendas Efetivas
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-3 bg-sky-500 rounded" /> Recebimentos
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-0.5 bg-amber-400" /> Meta Individual
              </span>
            </div>
          </div>

          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={employeePerformanceData}
                margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  tickFormatter={(val) => `R$${(val / 1000).toFixed(0)}k`} 
                />
                <Tooltip content={<CurrencyTooltip />} />
                <Bar dataKey="vendasRealizadas" name="Vendas Realizadas" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recebimentos" name="Recebimentos Efetuados" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                <Line 
                  type="monotone" 
                  dataKey="metaVendas" 
                  name="Meta de Vendas" 
                  stroke="#f59e0b" 
                  strokeWidth={2.5} 
                  strokeDasharray="4 4"
                  dot={{ r: 4, fill: '#f59e0b' }} 
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab: Temporal Evolution & Pacing */}
      {activeTab === 'collections' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                Trajetória Acumulada vs Ritmo Ideal da Meta
              </h3>
              <p className="text-xs text-slate-400">Acompanhamento diário para evitar surpresas no fechamento do período</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-0.5 bg-amber-400 stroke-dashed" /> Ritmo Ideal Linear
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-3 bg-emerald-500 rounded" /> Realizado Acumulado
              </span>
            </div>
          </div>

          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timelineData}
                margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="colorRealizado" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  tickFormatter={(val) => `R$${(val / 1000).toFixed(0)}k`} 
                />
                <Tooltip content={<CurrencyTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="ritmoIdeal" 
                  name="Ritmo Ideal Esperado" 
                  stroke="#f59e0b" 
                  strokeWidth={2} 
                  strokeDasharray="4 4" 
                  dot={false}
                />
                <Area 
                  type="monotone" 
                  dataKey="realizadoAcumulado" 
                  name="Realizado Acumulado" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorRealizado)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab: Radar Skills & Share */}
      {activeTab === 'radar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Radar Chart */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" />
                Radar Multidimensional de Performance
              </h3>
              <p className="text-xs text-slate-400">Benchmark da empresa (100) vs entrega real da equipe</p>
            </div>

            <div className="h-72 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                  <PolarRadiusAxis angle={30} domain={[0, 140]} stroke="#475569" fontSize={10} />
                  <Radar 
                    name="Benchmark Esperado" 
                    dataKey="benchmark" 
                    stroke="#0ea5e9" 
                    fill="#0ea5e9" 
                    fillOpacity={0.2} 
                  />
                  <Radar 
                    name={selectedEmployeeId === 'all' ? 'Desempenho da Equipe' : 'Desempenho do Colaborador'} 
                    dataKey="equipe" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.5} 
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Productivity & Conversion Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                Matriz de Conversão e Eficiência
              </h3>
              <p className="text-xs text-slate-400">Indicadores cruzados de produtividade da equipe</p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Ticket Médio por Venda Realizada</span>
                  <strong className="text-sm font-bold text-white font-mono">
                    R$ {activeEmployees.reduce((sum, e) => sum + e.salesCount, 0) > 0 
                      ? (totalSalesRealized / activeEmployees.reduce((sum, e) => sum + e.salesCount, 0)).toFixed(2)
                      : '0,00'}
                  </strong>
                </div>
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded">
                  Excelente
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Eficiência de Cobrança / Recuperação</span>
                  <strong className="text-sm font-bold text-white font-mono">
                    {totalDunningAttempts > 0 
                      ? `${Math.round((totalCollectionsRealized / (totalDunningAttempts * 350)) * 100)}%` 
                      : '0%'}
                  </strong>
                </div>
                <span className="text-[11px] font-bold text-sky-400 bg-sky-950/60 px-2 py-0.5 rounded">
                  Em Alta
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Taxa de Conclusão de Tarefas Operacionais</span>
                  <strong className="text-sm font-bold text-white font-mono">
                    {activeEmployees.reduce((sum, e) => sum + e.tasksCompleted + e.tasksPending, 0) > 0
                      ? `${Math.round((totalTasksCompleted / activeEmployees.reduce((sum, e) => sum + e.tasksCompleted + e.tasksPending, 0)) * 100)}%`
                      : '100%'}
                  </strong>
                </div>
                <span className="text-[11px] font-bold text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded">
                  {totalTasksCompleted} Concluídas
                </span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Analytical Performance Table by Employee */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-400" />
              Detalhamento da Equipe: Metas vs Realizado
            </h3>
            <p className="text-xs text-slate-400">Acompanhamento de metas individuais e status de atingimento</p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-300">
            {activeEmployees.length} colaboradores listados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Colaborador</th>
                <th className="p-3">Meta Vendas</th>
                <th className="p-3">Vendas Realizadas</th>
                <th className="p-3">% Atingido</th>
                <th className="p-3">Meta Recebimento</th>
                <th className="p-3">Recebido</th>
                <th className="p-3">Cobranças</th>
                <th className="p-3">Tarefas</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-slate-300">
              {displayedEmployees.map(emp => {
                const attainRate = emp.salesTarget > 0 ? Math.round((emp.salesTotal / emp.salesTarget) * 100) : 0;
                const isOver = attainRate >= 100;
                const isGood = attainRate >= 70;

                return (
                  <tr key={emp.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-3 font-sans font-bold text-white flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-300">
                        {emp.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span>{emp.name}</span>
                        <span className="block text-[10px] font-normal text-slate-400">{emp.role}</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-400">R$ {emp.salesTarget.toFixed(2)}</td>
                    <td className="p-3 font-bold text-emerald-400">R$ {emp.salesTotal.toFixed(2)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                          <div 
                            className={`h-full rounded-full ${isOver ? 'bg-purple-500' : isGood ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            style={{ width: `${Math.min(100, attainRate)}%` }}
                          />
                        </div>
                        <span className="font-bold">{attainRate}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-400">R$ {emp.collectionsTarget.toFixed(2)}</td>
                    <td className="p-3 font-bold text-sky-400">R$ {emp.collectionsTotal.toFixed(2)}</td>
                    <td className="p-3">{emp.dunningAttemptsCount}</td>
                    <td className="p-3">{emp.tasksCompleted}</td>
                    <td className="p-3 text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-sans ${
                        isOver 
                          ? 'bg-purple-950 text-purple-300 border border-purple-800' 
                          : isGood 
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' 
                          : 'bg-rose-950 text-rose-300 border border-rose-800'
                      }`}>
                        {isOver ? 'Meta Superada' : isGood ? 'No Ritmo' : 'Abaixo da Meta'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
