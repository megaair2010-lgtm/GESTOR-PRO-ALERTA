export type UserRole = 'admin' | 'manager' | 'operator';
export type UserStatus = 'active' | 'pending_approval' | 'rejected' | 'blocked';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatarUrl?: string;
  password?: string;
  status: UserStatus;
  department?: string;
  requestedAt?: string;
  authorizedAt?: string;
  authorizedBy?: string;
  notes?: string;
}

export type PaymentMethod = 
  | 'money' 
  | 'pix' 
  | 'bank_transfer' 
  | 'credit_card' 
  | 'debit_card' 
  | 'others';

export interface PaymentBreakdown {
  money: number;
  pix: number;
  bank_transfer: number;
  credit_card: number;
  debit_card: number;
  others: number;
}

// 1. PREVISÃO FINANCEIRA
export type ForecastScenario = 'optimistic' | 'normal' | 'conservative';

export interface CashForecastDay {
  date: string; // YYYY-MM-DD
  dayLabel: string;
  receivablesProjected: number;
  receivablesAdjusted: number; // based on scenario
  expensesProjected: number;
  expensesAdjusted: number;
  dailyNet: number;
  accumulatedBalance: number;
  availableForReinvestment: number;
  confidenceScore: number; // 0-100%
}

export interface FinancialForecastSummary {
  horizonDays: 30 | 60 | 90;
  scenario: ForecastScenario;
  totalReceivablesProjected: number;
  totalExpensesProjected: number;
  projectedEndingBalance: number;
  safetyReserveRequired: number;
  capitalAvailableForReinvestment: number;
  delinquencyDiscountRate: number; // e.g. 5%
}

// 2. HISTÓRICO DE CRÉDITO
export type PaymentPromiseStatus = 'pending' | 'kept' | 'broken' | 'rescheduled' | 'honored';
export type AgreementStatus = 'active' | 'completed' | 'breached';

export interface PaymentPromise {
  id: string;
  customerId: string;
  customerName: string;
  agreedDate: string;
  promiseDate?: string;
  amount: number;
  amountPromised?: number;
  status: PaymentPromiseStatus;
  operatorName?: string;
  notes: string;
  createdAt: string;
}

export interface CreditAgreement {
  id: string;
  customerId: string;
  originalDebt: number;
  renegotiatedAmount: number;
  installmentsCount: number;
  installmentsPaid: number;
  status: AgreementStatus;
  startDate: string;
  notes: string;
}

export interface PaymentRecord {
  id: string;
  customerId: string;
  saleId?: string;
  productDescription?: string;
  purchaseDate?: string;
  installmentsCount?: number;
  installmentNumber: number;
  dueDate: string;
  paidDate?: string;
  amount: number;
  status: 'paid_on_time' | 'paid_late' | 'pending' | 'overdue';
  daysOverdue: number;
}

export interface CustomerCreditProfile {
  id: string;
  name: string;
  document: string; // CPF/CNPJ
  phone: string;
  email: string;
  internalScore: number; // 0 to 100 calculated internally
  scoreRating: 'Excelente' | 'Bom' | 'Moderado' | 'Alerta' | 'Crítico' | 'Regular';
  totalPurchasesCount: number;
  totalPurchasesValue: number;
  paidOnTimeCount: number;
  latePaymentsCount: number;
  maxDelayRecordedDays: number;
  currentOverdueValue: number;
  requiresManualReview: boolean;
  manualReviewReason?: string;
  lastPaymentDate?: string;
  creditLimit?: number; // Limite de crédito aprovado
  creditUsed?: number;
  address?: string;
  city?: string;
  state?: string;
  status?: 'active' | 'inactive' | 'blocked' | 'pending';
  createdAt?: string;
  paymentPromises: PaymentPromise[];
  agreements: CreditAgreement[];
  paymentHistory: PaymentRecord[];
}

// 3. DESEMPENHO DA EQUIPE
export interface EmployeeMetric {
  id: string;
  name: string;
  role: string;
  avatar: string;
  salesTotal: number;
  salesCount: number;
  collectionsTotal: number; // recebimentos efetuados
  collectionsCount: number;
  dunningAttemptsCount: number; // cobranças realizadas
  tasksCompleted: number;
  tasksPending: number;
  salesTarget: number;
  collectionsTarget: number;
  points: number;
  badge: 'Ouro' | 'Prata' | 'Bronze' | 'Destaque' | 'Iniciante';
}

// 4. FECHAMENTO DE CAIXA
export type CashMovementType = 'opening' | 'sale_inflow' | 'collection_inflow' | 'supply' | 'bleeding' | 'expense';

export interface CashMovement {
  id: string;
  registerId: string;
  timestamp: string;
  type: CashMovementType;
  description: string;
  method: PaymentMethod;
  amount: number;
  operatorId: string;
  operatorName: string;
  authorizedBy?: string;
}

export interface CashRegisterSession {
  id: string;
  date: string; // YYYY-MM-DD
  openedAt: string;
  closedAt?: string;
  operatorId: string;
  operatorName: string;
  status: 'open' | 'reconciling' | 'closed';
  initialBalance: number; // fundo de troco
  systemBreakdown: PaymentBreakdown;
  systemTotal: number;
  physicalBreakdown?: PaymentBreakdown;
  physicalTotal?: number;
  differenceTotal?: number; // physical - system
  differenceNotes?: string;
  movements: CashMovement[];
  closedBy?: string;
  reviewedBy?: string;
}

// 5. CENTRAL DE ALERTAS
export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertCategory = 
  | 'overdue_installment' 
  | 'upcoming_installment' 
  | 'customer_no_contact' 
  | 'low_stock' 
  | 'bill_to_pay' 
  | 'overdue_task' 
  | 'goal_at_risk';

export interface AlertItem {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  description: string;
  referenceId?: string;
  relatedEntityName?: string;
  dueDate?: string;
  amount?: number;
  actionLabel: string;
  actionType: 'whatsapp' | 'view_customer' | 'view_product' | 'pay_bill' | 'complete_task' | 'dismiss';
  actionPayload?: string;
  createdAt: string;
  isDismissed?: boolean;
}

// 6. PRODUTOS & CÓDIGO DE BARRAS
export interface Product {
  id: string;
  barcode: string; // EAN-13, CODE128, etc.
  name: string;
  category: string;
  costPrice: number;
  salePrice: number;
  stockCurrent: number;
  stockMinimum: number;
  location?: string;
  unit: string;
  lastUpdated: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  operatorName: string;
  timestamp: string;
}

export interface CompanySettings {
  corporateName: string; // Razão Social
  tradeName: string; // Nome Fantasia
  documentCnpj: string;
  stateRegistration: string; // Inscrição Estadual
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  logoUrl?: string;
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  taxInfo: {
    taxRegime: 'simples_nacional' | 'lucro_presumido' | 'lucro_real' | 'mei' | string;
    defaultTaxRate: number; // e.g. 6.5%
    averageTaxRate?: number;
    cnae?: string;
    cnaePrincipal?: string;
    municipalRegistration?: string;
  };
  preferences: {
    currency: string;
    defaultMinimumStockAlert: number;
    defaultStockMinimum?: number;
    monthlyLateInterestRate: number; // e.g. 2%
    defaultOverdueInterestRate?: number;
    defaultOverduePenaltyRate?: number;
    cashDifferenceTolerance: number; // e.g. 10.00
    cashToleranceAmount?: number;
  };
}

// 7. METAS COMERCIAIS
export interface CommercialGoal {
  id: string;
  title: string;
  type: 'revenue' | 'net_profit' | 'cash_collection' | 'delinquency_reduction' | 'debt_recovery';
  targetValue: number;
  currentValue: number;
  unit: 'currency' | 'percentage';
  month: string; // YYYY-MM
  status: 'on_track' | 'at_risk' | 'behind' | 'achieved';
  projectionEndOfMonth: number;
  businessDaysLeft: number;
}

// 8. BACKUP E RECUPERAÇÃO
export interface BackupRecord {
  id: string;
  timestamp: string;
  type: 'manual' | 'scheduled_auto' | 'pre_update';
  sizeBytes: number;
  recordsCount: {
    clients: number;
    sales: number;
    cashMovements: number;
    products: number;
    auditLogs: number;
  };
  checksum: string;
  dataJson: string; // serialized snapshot
  notes?: string;
}

// 10. INTEGRIDADE & TRILHA DE AUDITORIA
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  operatorId: string;
  operatorName: string;
  operatorRole: UserRole;
  action: string;
  category: 'FINANCEIRO' | 'CAIXA' | 'CREDITO' | 'ESTOQUE' | 'EQUIPE' | 'SISTEMA' | 'SEGURANCA' | 'IA_LANCAMENTO' | 'CONFIGURACAO';
  details: string;
  ipDevice: string;
  previousValue?: string;
  newValue?: string;
  idempotencyKey?: string;
}

// 11. IA LANÇAMENTO INTELIGENTE
export interface AISaleItemDraft {
  productName: string;
  matchedProductId?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface AISaleDraft {
  customerDetails?: Pick<CustomerCreditProfile, "phone" | "document" | "email" | "address" | "city" | "state">;
  purchaseDate?: string;
  id: string;
  customerName: string;
  matchedCustomerId?: string;
  isNewCustomer: boolean;
  items: AISaleItemDraft[];
  totalAmount: number;
  downPayment: number; // entrada em dinheiro/pix
  downPaymentMethod: PaymentMethod;
  installmentsCount: number; // e.g. 15
  installmentAmount: number; // e.g. 350
  firstDueDate: string; // YYYY-MM-DD
  dueDayRule: string; // e.g. "Dia 10 de cada mês"
  deductStock: boolean;
  status: 'valid' | 'needs_confirmation' | 'warning';
  notes: string;
  validationIssues?: string[];
}

export interface AIStockDraft {
  id: string;
  type: 'in' | 'out' | 'adjust';
  productName: string;
  matchedProductId?: string;
  quantity: number;
  unitPrice?: number;
  location?: string;
  reason: string;
  status: 'valid' | 'needs_confirmation';
  notes?: string;
}

export interface AIPaymentDraft {
  id: string;
  customerName: string;
  matchedCustomerId?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  destination: 'caixa' | 'banco';
  date: string;
  notes: string;
  status: 'valid' | 'needs_confirmation';
}

export interface AITaskDraft {
  id: string;
  title: string;
  customerName?: string;
  dueDate: string;
  priority: 'high' | 'normal';
  category: 'cobranca' | 'contato' | 'operacional';
  description: string;
  status: 'valid' | 'needs_confirmation';
}

export interface AIInterpretationResult {
  id: string;
  rawText: string;
  interpretedAt: string;
  sales: AISaleDraft[];
  stockMovements: AIStockDraft[];
  payments: AIPaymentDraft[];
  tasks: AITaskDraft[];
  summary: string;
  warnings: string[];
  missingFieldsAlerts: string[];
  duplicityAlerts: string[];
  totalCalculatedValue: number;
}

export interface AIConfirmedBatch {
  id: string;
  timestamp: string;
  operatorId: string;
  operatorName: string;
  operatorRole: UserRole;
  rawText: string;
  summary: string;
  counts: {
    sales: number;
    stockMovements: number;
    payments: number;
    tasks: number;
    newCustomers: number;
  };
  totalValue: number;
  createdEntityIds: {
    customerIds: string[];
    saleIds: string[];
    paymentRecordIds: string[];
    cashMovementIds: string[];
    productAdjustmentIds: string[];
    taskAlertIds: string[];
  };
  isReversed?: boolean;
  reversedAt?: string;
  reversedBy?: string;
  reversalReason?: string;
}

