import { CustomerCreditProfile, PaymentPromise, CreditAgreement, PaymentRecord } from '../types/gestor';

export function calculateCustomerCreditMetrics(
  customerId: string,
  history: PaymentRecord[],
  promises: PaymentPromise[],
  agreements: CreditAgreement[],
  currentPurchasesCount: number,
  currentPurchasesValue: number
): {
  internalScore: number;
  scoreRating: 'Excelente' | 'Bom' | 'Moderado' | 'Alerta' | 'Crítico';
  paidOnTimeCount: number;
  latePaymentsCount: number;
  maxDelayRecordedDays: number;
  currentOverdueValue: number;
  requiresManualReview: boolean;
  manualReviewReason?: string;
  punctualityRate: number;
} {
  const customerHistory = history.filter(p => p.customerId === customerId);
  const customerPromises = promises.filter(p => p.customerId === customerId);
  const customerAgreements = agreements.filter(a => a.customerId === customerId);

  const totalPayments = customerHistory.length;
  const onTimePayments = customerHistory.filter(p => p.status === 'paid_on_time').length;
  const latePayments = customerHistory.filter(p => p.status === 'paid_late' || p.status === 'overdue').length;
  
  let maxDelay = 0;
  let currentOverdue = 0;

  customerHistory.forEach(p => {
    if (p.daysOverdue > maxDelay) {
      maxDelay = p.daysOverdue;
    }
    if (p.status === 'overdue') {
      currentOverdue += p.amount;
    }
  });

  const punctualityRate = totalPayments > 0 ? (onTimePayments / totalPayments) * 100 : 100;

  // Base score starting at 80 for new or normal customers
  let score = 80;

  if (totalPayments >= 3) {
    // Proportional to on-time percentage (up to +20 or down to -40)
    score = Math.round((punctualityRate / 100) * 85);
  }

  // Volume bonus (up to +15 for proven loyal track record)
  if (currentPurchasesCount >= 5 && punctualityRate >= 80) {
    score += 10;
  }
  if (currentPurchasesCount >= 10 && punctualityRate >= 90) {
    score += 5;
  }

  // Penalty for max delay days
  if (maxDelay > 45) {
    score -= 25;
  } else if (maxDelay > 20) {
    score -= 15;
  } else if (maxDelay > 7) {
    score -= 8;
  }

  // Broken promises penalty
  const brokenPromises = customerPromises.filter(p => p.status === 'broken').length;
  score -= brokenPromises * 20;

  // Kept promises bonus
  const keptPromises = customerPromises.filter(p => p.status === 'kept').length;
  score += keptPromises * 5;

  // Breached agreement penalty
  const breachedAgreements = customerAgreements.filter(a => a.status === 'breached').length;
  score -= breachedAgreements * 35;

  // Clamp 0 to 100
  score = Math.max(5, Math.min(100, score));

  // Determine Rating
  let scoreRating: 'Excelente' | 'Bom' | 'Moderado' | 'Alerta' | 'Crítico';
  if (score >= 90) scoreRating = 'Excelente';
  else if (score >= 75) scoreRating = 'Bom';
  else if (score >= 60) scoreRating = 'Moderado';
  else if (score >= 40) scoreRating = 'Alerta';
  else scoreRating = 'Crítico';

  // Manual review criteria for installment sales:
  let requiresManualReview = false;
  let manualReviewReason = '';

  if (currentOverdue > 0) {
    requiresManualReview = true;
    manualReviewReason = `Possui R$ ${currentOverdue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em parcelas vencidas em aberto.`;
  } else if (score < 65) {
    requiresManualReview = true;
    manualReviewReason = `Score interno baixo (${score}/100) devido a histórico de atrasos de até ${maxDelay} dias.`;
  } else if (brokenPromises > 0) {
    requiresManualReview = true;
    manualReviewReason = `Registrada ${brokenPromises} promessa(s) de pagamento não cumprida(s).`;
  } else if (maxDelay > 30) {
    requiresManualReview = true;
    manualReviewReason = `Cliente registrou atraso histórico severo (${maxDelay} dias). Exige aprovação gerencial.`;
  }

  return {
    internalScore: score,
    scoreRating,
    paidOnTimeCount: onTimePayments,
    latePaymentsCount: latePayments,
    maxDelayRecordedDays: maxDelay,
    currentOverdueValue: currentOverdue,
    requiresManualReview,
    manualReviewReason: requiresManualReview ? manualReviewReason : undefined,
    punctualityRate: Math.round(punctualityRate),
  };
}
