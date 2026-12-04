import { 
  UserProfile, 
  CustomerCreditProfile, 
  EmployeeMetric, 
  CashRegisterSession, 
  AlertItem, 
  Product, 
  CommercialGoal, 
  AuditLogEntry, 
  BackupRecord,
  PaymentPromise,
  CreditAgreement,
  PaymentRecord,
  CompanySettings,
  StockMovement
} from '../types/gestor';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr_master',
    name: 'Engenharia MegaAir (Diretor)',
    role: 'admin',
    email: 'engenharia.megaair@gmail.com',
    password: 'admin',
    status: 'active',
    department: 'Diretoria Executiva',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    authorizedAt: '2026-11-01',
    authorizedBy: 'Sistema Master',
  },
  {
    id: 'usr_admin',
    name: 'Carlos Mendes',
    role: 'admin',
    email: 'carlos.diretoria@gestorpro.com.br',
    password: 'admin',
    status: 'active',
    department: 'Diretoria',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    authorizedAt: '2026-11-01',
    authorizedBy: 'Diretoria',
  },
  {
    id: 'usr_manager',
    name: 'Mariana Duarte',
    role: 'manager',
    email: 'mariana.financeiro@gestorpro.com.br',
    password: '123',
    status: 'active',
    department: 'Financeiro',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
    authorizedAt: '2026-11-02',
    authorizedBy: 'Carlos Mendes',
  },
  {
    id: 'usr_operator',
    name: 'Lucas Ferreira',
    role: 'operator',
    email: 'lucas.caixa@gestorpro.com.br',
    password: '123',
    status: 'active',
    department: 'Caixa & Atendimento',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    authorizedAt: '2026-11-03',
    authorizedBy: 'Carlos Mendes',
  },
  {
    id: 'usr_pending_1',
    name: 'Rodrigo Barbosa',
    role: 'operator',
    email: 'rodrigo.vendas@empresa.com.br',
    password: '123',
    status: 'pending_approval',
    department: 'Comercial / Vendas',
    requestedAt: '2026-11-10 17:30',
    notes: 'Novo consultor comercial externo contratado hoje. Solicita acesso ao módulo de vendas e clientes.',
  },
  {
    id: 'usr_pending_2',
    name: 'Aline Moreira',
    role: 'operator',
    email: 'aline.caixa@empresa.com.br',
    password: '123',
    status: 'pending_approval',
    department: 'Caixa & PDV',
    requestedAt: '2026-11-10 18:05',
    notes: 'Operadora de caixa turno da tarde. Solicita acesso ao Fechamento de Caixa e Leitor de Barras.',
  },
];

// Base zerada para cadastro manual item a item
export const INITIAL_PAYMENT_RECORDS: PaymentRecord[] = [];

export const INITIAL_PROMISES: PaymentPromise[] = [];

export const INITIAL_AGREEMENTS: CreditAgreement[] = [];

export const INITIAL_CUSTOMERS: CustomerCreditProfile[] = [];

export const INITIAL_EMPLOYEES: EmployeeMetric[] = [
  {
    id: 'emp_01',
    name: 'Renata Vasconcelos',
    role: 'Consultora Comercial',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
    salesTotal: 0,
    salesCount: 0,
    collectionsTotal: 0,
    collectionsCount: 0,
    dunningAttemptsCount: 0,
    tasksCompleted: 0,
    tasksPending: 0,
    salesTarget: 50000,
    collectionsTarget: 40000,
    points: 0,
    badge: 'Iniciante',
  },
  {
    id: 'emp_02',
    name: 'Felipe Albuquerque',
    role: 'Executivo de Vendas',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    salesTotal: 0,
    salesCount: 0,
    collectionsTotal: 0,
    collectionsCount: 0,
    dunningAttemptsCount: 0,
    tasksCompleted: 0,
    tasksPending: 0,
    salesTarget: 45000,
    collectionsTarget: 35000,
    points: 0,
    badge: 'Iniciante',
  },
  {
    id: 'emp_03',
    name: 'Camila Peixoto',
    role: 'Especialista em Cobrança',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
    salesTotal: 0,
    salesCount: 0,
    collectionsTotal: 0,
    collectionsCount: 0,
    dunningAttemptsCount: 0,
    tasksCompleted: 0,
    tasksPending: 0,
    salesTarget: 20000,
    collectionsTarget: 50000,
    points: 0,
    badge: 'Iniciante',
  },
  {
    id: 'emp_04',
    name: 'Lucas Ferreira',
    role: 'Operador de Caixa e Balcão',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    salesTotal: 0,
    salesCount: 0,
    collectionsTotal: 0,
    collectionsCount: 0,
    dunningAttemptsCount: 0,
    tasksCompleted: 0,
    tasksPending: 0,
    salesTarget: 30000,
    collectionsTarget: 28000,
    points: 0,
    badge: 'Iniciante',
  },
];

export const INITIAL_PRODUCTS: Product[] = [];

export const INITIAL_CASH_SESSION: CashRegisterSession | null = null;

export const INITIAL_PAST_CASH_SESSIONS: CashRegisterSession[] = [];

export const INITIAL_ALERTS: AlertItem[] = [];

export const INITIAL_COMMERCIAL_GOALS: CommercialGoal[] = [
  {
    id: 'goal_01',
    title: 'Faturamento Bruto Mensal',
    type: 'revenue',
    targetValue: 100000,
    currentValue: 0,
    unit: 'currency',
    month: '2026-11',
    status: 'on_track',
    projectionEndOfMonth: 0,
    businessDaysLeft: 14,
  },
  {
    id: 'goal_02',
    title: 'Lucro Líquido Operacional',
    type: 'net_profit',
    targetValue: 30000,
    currentValue: 0,
    unit: 'currency',
    month: '2026-11',
    status: 'on_track',
    projectionEndOfMonth: 0,
    businessDaysLeft: 14,
  },
  {
    id: 'goal_03',
    title: 'Recebimento Líquido em Caixa',
    type: 'cash_collection',
    targetValue: 90000,
    currentValue: 0,
    unit: 'currency',
    month: '2026-11',
    status: 'on_track',
    projectionEndOfMonth: 0,
    businessDaysLeft: 14,
  },
  {
    id: 'goal_04',
    title: 'Taxa de Inadimplência Máxima',
    type: 'delinquency_reduction',
    targetValue: 4.0,
    currentValue: 0,
    unit: 'percentage',
    month: '2026-11',
    status: 'on_track',
    projectionEndOfMonth: 0,
    businessDaysLeft: 14,
  },
  {
    id: 'goal_05',
    title: 'Recuperação de Capital em Atraso',
    type: 'debt_recovery',
    targetValue: 15000,
    currentValue: 0,
    unit: 'currency',
    month: '2026-11',
    status: 'on_track',
    projectionEndOfMonth: 0,
    businessDaysLeft: 14,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud_zero_01',
    timestamp: new Date().toISOString(),
    operatorId: 'usr_admin',
    operatorName: 'Carlos Mendes',
    operatorRole: 'admin',
    action: 'SISTEMA_ZERADO',
    category: 'SISTEMA',
    details: 'Banco de dados e planilhas inicializados zerados. Pronto para inclusão manual item a item de clientes, produtos, vendas e caixa.',
    ipDevice: 'Sistema Gestor Pro',
    newValue: 'Base Limpa / Zerada',
  },
];

export const INITIAL_BACKUPS: BackupRecord[] = [];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [];

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  corporateName: 'MegaAir Engenharia & Climatização Ltda.',
  tradeName: 'Gestor Pro - MegaAir',
  documentCnpj: '42.189.540/0001-88',
  stateRegistration: '142.980.551.112',
  phone: '(11) 3450-8000',
  whatsapp: '(11) 98765-4321',
  email: 'engenharia.megaair@gmail.com',
  logoUrl: '',
  address: {
    street: 'Av. Paulista',
    number: '1842',
    complement: 'Torre Norte - Conjunto 1204',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01310-200',
  },
  taxInfo: {
    taxRegime: 'simples_nacional',
    defaultTaxRate: 6.5,
    cnae: '4322-3/02 - Instalação e manutenção de sistemas centrais de ar condicionado',
  },
  preferences: {
    currency: 'BRL',
    defaultMinimumStockAlert: 5,
    monthlyLateInterestRate: 2.0,
    cashDifferenceTolerance: 10.0,
  },
};
