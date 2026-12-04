import { CashForecastDay, FinancialForecastSummary, ForecastScenario } from '../types/gestor';

export interface BaseProjectionInputs {
  currentLiquidBalance: number;
  fixedMonthlyExpenses: number;
  expectedReceivablesSchedule: { dueDate: string; amount: number; description: string }[];
  scheduledExpenses: { dueDate: string; amount: number; description: string }[];
  safetyReserveThreshold: number; // minimum cash reserve required (ex: 20000)
}

export function generateCashProjection(
  inputs: BaseProjectionInputs,
  horizonDays: 30 | 60 | 90 = 30,
  scenario: ForecastScenario = 'normal'
): {
  days: CashForecastDay[];
  summary: FinancialForecastSummary;
} {
  const days: CashForecastDay[] = [];
  const today = new Date();
  
  // Scenario multipliers
  let receivableMultiplier = 1.0;
  let expenseMultiplier = 1.0;
  let delinquencyRate = 0.05; // 5% default

  if (scenario === 'optimistic') {
    receivableMultiplier = 1.15; // +15% sales/collections
    delinquencyRate = 0.01; // minimal delinquency
    expenseMultiplier = 0.98; // cost efficiency
  } else if (scenario === 'conservative') {
    receivableMultiplier = 0.80; // -20% sales/slow collections
    delinquencyRate = 0.12; // 12% stress default
    expenseMultiplier = 1.10; // +10% contingency inflation
  } else {
    // normal
    receivableMultiplier = 1.0;
    delinquencyRate = 0.05;
    expenseMultiplier = 1.0;
  }

  let runningBalance = inputs.currentLiquidBalance;
  let totalReceivablesProjected = 0;
  let totalExpensesProjected = 0;

  for (let i = 1; i <= horizonDays; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + i);
    const dateStr = targetDate.toISOString().split('T')[0];
    const isWeekend = targetDate.getDay() === 0 || targetDate.getDay() === 6;

    // Daily receivables from scheduled installments
    const scheduledDayReceivables = inputs.expectedReceivablesSchedule
      .filter(item => item.dueDate === dateStr)
      .reduce((sum, item) => sum + item.amount, 0);

    // Baseline daily sales average based on working days
    const dailyBaseSales = isWeekend ? 850 : 2600;
    const grossDayReceivables = scheduledDayReceivables + dailyBaseSales;

    // Apply scenario adjustment
    const adjustedDayReceivables = Math.round(grossDayReceivables * (1 - delinquencyRate) * receivableMultiplier);

    // Scheduled expenses for this date
    const scheduledDayExpenses = inputs.scheduledExpenses
      .filter(item => item.dueDate === dateStr)
      .reduce((sum, item) => sum + item.amount, 0);

    // Fixed daily operating cost (fixedMonthly / 30)
    const dailyFixedOperating = inputs.fixedMonthlyExpenses / 30;
    const grossDayExpenses = scheduledDayExpenses + (isWeekend ? dailyFixedOperating * 0.4 : dailyFixedOperating);

    // Apply scenario adjustment
    const adjustedDayExpenses = Math.round(grossDayExpenses * expenseMultiplier);

    const dailyNet = adjustedDayReceivables - adjustedDayExpenses;
    runningBalance += dailyNet;

    totalReceivablesProjected += adjustedDayReceivables;
    totalExpensesProjected += adjustedDayExpenses;

    // Available for reinvestment is anything above safety reserve threshold
    const availableForReinvestment = Math.max(0, runningBalance - inputs.safetyReserveThreshold);

    // Confidence decreases further out in time
    const confidenceScore = Math.max(50, Math.round(98 - (i * 0.48)));

    const dayName = targetDate.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });

    days.push({
      date: dateStr,
      dayLabel: dayName,
      receivablesProjected: grossDayReceivables,
      receivablesAdjusted: adjustedDayReceivables,
      expensesProjected: grossDayExpenses,
      expensesAdjusted: adjustedDayExpenses,
      dailyNet,
      accumulatedBalance: runningBalance,
      availableForReinvestment,
      confidenceScore,
    });
  }

  const projectedEndingBalance = runningBalance;
  const capitalAvailableForReinvestment = Math.max(0, projectedEndingBalance - inputs.safetyReserveThreshold);

  return {
    days,
    summary: {
      horizonDays,
      scenario,
      totalReceivablesProjected,
      totalExpensesProjected,
      projectedEndingBalance,
      safetyReserveRequired: inputs.safetyReserveThreshold,
      capitalAvailableForReinvestment,
      delinquencyDiscountRate: Math.round(delinquencyRate * 100),
    },
  };
}
