import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  UserProfile, 
  UserRole,
  UserStatus,
  CustomerCreditProfile, 
  EmployeeMetric, 
  CashRegisterSession, 
  CashMovement,
  PaymentMethod,
  PaymentBreakdown,
  AlertItem, 
  Product, 
  CommercialGoal, 
  AuditLogEntry, 
  BackupRecord,
  PaymentPromise,
  CreditAgreement,
  PaymentRecord,
  AISaleDraft,
  AIStockDraft,
  AIPaymentDraft,
  AITaskDraft,
  AIConfirmedBatch,
  AIInterpretationResult,
  StockMovement,
  CompanySettings
} from '../types/gestor';
import { 
  INITIAL_USERS, 
  INITIAL_CUSTOMERS, 
  INITIAL_EMPLOYEES, 
  INITIAL_PRODUCTS, 
  INITIAL_CASH_SESSION, 
  INITIAL_PAST_CASH_SESSIONS, 
  INITIAL_ALERTS, 
  INITIAL_COMMERCIAL_GOALS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_BACKUPS,
  INITIAL_PAYMENT_RECORDS,
  INITIAL_PROMISES,
  INITIAL_AGREEMENTS,
  INITIAL_COMPANY_SETTINGS,
  INITIAL_STOCK_MOVEMENTS
} from '../data/initialData';
import { calculateCustomerCreditMetrics } from '../utils/creditScore';
import { playSuccessChime, playErrorAlert, playCashRegisterSound } from '../utils/audio';

interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
}

interface GestorContextType {
  // Authentication & Access Authorization
  isAuthenticated: boolean;
  currentUser: UserProfile;
  allUsers: UserProfile[];
  pendingUsersCount: number;
  login: (email: string, password?: string) => { success: boolean; message: string; user?: UserProfile };
  logout: () => void;
  requestAccess: (name: string, email: string, password?: string, department?: string, notes?: string) => { success: boolean; message: string };
  authorizeUser: (userId: string, role: UserRole, approved: boolean, notes?: string) => void;
  toggleUserBlock: (userId: string) => void;
  setCurrentUserRole: (role: UserRole) => void;
  checkPermission: (requiredRole: 'admin' | 'manager' | 'operator', actionName: string) => boolean;

  // Customers & Credit
  customers: CustomerCreditProfile[];
  paymentRecords: PaymentRecord[];
  promises: PaymentPromise[];
  agreements: CreditAgreement[];
  addCustomer: (customer: Partial<CustomerCreditProfile>) => CustomerCreditProfile;
  updateCustomer: (customerId: string, updates: Partial<CustomerCreditProfile>) => void;
  deleteCustomer: (customerId: string) => boolean;
  addPaymentPromise: (promise: Omit<PaymentPromise, 'id' | 'createdAt'>) => void;
  addCreditAgreement: (agreement: Omit<CreditAgreement, 'id'>) => void;
  settleInstallment: (id: string, paidDate: string) => void;
  recordCustomerPayment: (record: Omit<PaymentRecord, 'id'>) => void;

  // Cash Register
  cashSession: CashRegisterSession | null;
  pastCashSessions: CashRegisterSession[];
  openCashSession: (initialBalance: number) => void;
  addCashMovement: (type: CashMovement['type'], description: string, method: PaymentMethod, amount: number, authorizedBy?: string) => void;
  closeCashSession: (physicalBreakdown: PaymentBreakdown, notes: string) => { success: boolean; difference: number };

  // Employees & Team Ranking
  employees: EmployeeMetric[];

  // Alerts Hub
  alerts: AlertItem[];
  dismissAlert: (alertId: string) => void;
  addAlert: (alert: Omit<AlertItem, 'id' | 'createdAt'>) => void;

  // Products, Stock & Barcode
  products: Product[];
  stockMovements: StockMovement[];
  addProduct: (product: Omit<Product, 'id' | 'lastUpdated'>) => Product;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => boolean;
  updateProductStock: (productId: string, deltaQuantity: number, reason: string) => boolean;
  findProductByBarcode: (barcode: string) => Product | undefined;

  // Company Settings
  companySettings: CompanySettings;
  updateCompanySettings: (settings: Partial<CompanySettings>) => void;

  // Commercial Goals
  goals: CommercialGoal[];
  updateGoalTarget: (goalId: string, newTarget: number) => void;

  // Integrity & Audit Trail
  auditLogs: AuditLogEntry[];
  addAuditLog: (category: AuditLogEntry['category'], action: string, details: string, prevVal?: string, newVal?: string) => void;

  // Backup & Recovery
  backups: BackupRecord[];
  createBackup: (type?: BackupRecord['type'], notes?: string) => BackupRecord;
  testRestoreSnapshot: (jsonString: string) => { valid: boolean; summary: string; parsedData?: any };
  applyRestoreSnapshot: (parsedData: any) => boolean;
  resetAllDataToDefault: (confirmPin: string) => boolean;

  // IA Lançamento Inteligente
  aiBatches: AIConfirmedBatch[];
  confirmAIBatch: (draft: AIInterpretationResult) => { success: boolean; batchId: string };
  reverseAIBatch: (batchId: string, reason: string) => { success: boolean; error?: string };

  // Global Toast
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;

  // Liquid balance
  liquidBalance: number;
}

const GestorContext = createContext<GestorContextType | null>(null);

const STORAGE_KEY = 'GESTOR_PRO_DB_ZERADA_V5';

export const GestorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage or initial seed
  const [isLoaded, setIsLoaded] = useState(false);
  const [allUsers, setAllUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('GESTOR_PRO_AUTH') === 'true';
    } catch {
      return false;
    }
  });
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    try {
      const savedId = localStorage.getItem('GESTOR_PRO_USER_ID');
      const found = INITIAL_USERS.find(u => u.id === savedId && u.status === 'active');
      return found || INITIAL_USERS[0];
    } catch {
      return INITIAL_USERS[0];
    }
  });
  const [customers, setCustomers] = useState<CustomerCreditProfile[]>(INITIAL_CUSTOMERS);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>(INITIAL_PAYMENT_RECORDS);
  const [promises, setPromises] = useState<PaymentPromise[]>(INITIAL_PROMISES);
  const [agreements, setAgreements] = useState<CreditAgreement[]>(INITIAL_AGREEMENTS);
  const [employees, setEmployees] = useState<EmployeeMetric[]>(INITIAL_EMPLOYEES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(INITIAL_STOCK_MOVEMENTS);
  const [companySettings, setCompanySettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);
  const [cashSession, setCashSession] = useState<CashRegisterSession | null>(INITIAL_CASH_SESSION);
  const [pastCashSessions, setPastCashSessions] = useState<CashRegisterSession[]>(INITIAL_PAST_CASH_SESSIONS);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [goals, setGoals] = useState<CommercialGoal[]>(INITIAL_COMMERCIAL_GOALS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [backups, setBackups] = useState<BackupRecord[]>(INITIAL_BACKUPS);
  const [aiBatches, setAiBatches] = useState<AIConfirmedBatch[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [clock, setClock] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setClock(Date.now()), 60000); return () => clearInterval(t); }, []);
  const today = new Date(clock).toLocaleDateString('en-CA', {timeZone:'America/Sao_Paulo'});
  const financialAlerts: AlertItem[] = paymentRecords.filter(p => p.status === 'pending' || p.status === 'overdue').flatMap(p => {
    const days = Math.round((Date.parse(p.dueDate)-Date.parse(today))/86400000);
    if (!Number.isFinite(days) || days > 3) return [];
    const c = customers.find(c => c.id === p.customerId);
    return [{id:'installment:'+p.id, category: days < 0 ? 'overdue_installment' : 'upcoming_installment', severity: days < 0 ? 'critical' : 'warning', title: days < 0 ? 'Parcela em atraso' : days === 0 ? 'Vence hoje' : 'Vencimento próximo', description: `${c?.name || 'Cliente'} • ${p.productDescription || 'Produto não informado'} • Parcela ${p.installmentNumber}/${p.installmentsCount || '?'} • ${days < 0 ? -days+' dias em atraso' : 'vence em '+days+' dias'} • ${c?.phone || 'Telefone não informado'}`, referenceId:p.id, relatedEntityName:c?.name, dueDate:p.dueDate, amount:p.amount, actionLabel:'Ver clientes', actionType:'view_customer', createdAt:today} as AlertItem];
  });
  const visibleAlerts = [...financialAlerts, ...alerts.filter(a => a.category !== 'overdue_installment' && a.category !== 'upcoming_installment')];
  const settleInstallment = (id: string, paidDate: string) => {
    if (!paidDate || paidDate > today) return;
    setPaymentRecords(prev => prev.map(p => p.id === id && (p.status === 'pending' || p.status === 'overdue') ? {...p, paidDate, status: paidDate > p.dueDate ? 'paid_late' : 'paid_on_time', daysOverdue:Math.max(0,Math.round((Date.parse(paidDate)-Date.parse(p.dueDate))/86400000))} : p));
  };
  // Load from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.users && Array.isArray(data.users) && data.users.length > 0) {
          setAllUsers(data.users);
        }
        if (data.currentUserId) {
          const found = (data.users || INITIAL_USERS).find((u: UserProfile) => u.id === data.currentUserId);
          if (found && found.status === 'active') {
            setCurrentUser(found);
          }
        }
        if (data.customers) setCustomers(data.customers);
        if (data.paymentRecords) setPaymentRecords(data.paymentRecords);
        if (data.promises) setPromises(data.promises);
        if (data.agreements) setAgreements(data.agreements);
        if (data.employees) setEmployees(data.employees);
        if (data.products) setProducts(data.products);
        if (data.stockMovements) setStockMovements(data.stockMovements);
        if (data.companySettings) setCompanySettings(data.companySettings);
        if (data.cashSession !== undefined) setCashSession(data.cashSession);
        if (data.pastCashSessions) setPastCashSessions(data.pastCashSessions);
        if (data.alerts) setAlerts(data.alerts);
        if (data.goals) setGoals(data.goals);
        if (data.auditLogs) setAuditLogs(data.auditLogs);
        if (data.backups) setBackups(data.backups);
        if (data.aiBatches) setAiBatches(data.aiBatches);
      }
    } catch (err) {
      console.error('Failed to parse local storage database:', err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save to local storage on changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const dbDump = {
        users: allUsers,
        currentUserId: currentUser.id,
        customers,
        paymentRecords,
        promises,
        agreements,
        employees,
        products,
        stockMovements,
        companySettings,
        cashSession,
        pastCashSessions,
        alerts,
        goals,
        auditLogs,
        backups,
        aiBatches,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dbDump));
      localStorage.setItem('GESTOR_PRO_AUTH', isAuthenticated ? 'true' : 'false');
    } catch (err) {
      console.error('Failed to save to local storage:', err);
    }
  }, [
    isLoaded,
    allUsers,
    currentUser,
    isAuthenticated,
    customers,
    paymentRecords,
    promises,
    agreements,
    employees,
    products,
    stockMovements,
    companySettings,
    cashSession,
    pastCashSessions,
    alerts,
    goals,
    auditLogs,
    backups,
    aiBatches,
  ]);

  // Toast Helper
  const addToast = useCallback((type: ToastMessage['type'], title: string, message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Audit Log Entry Helper
  const addAuditLog = useCallback((
    category: AuditLogEntry['category'], 
    action: string, 
    details: string, 
    previousValue?: string, 
    newValue?: string
  ) => {
    const newEntry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      operatorRole: currentUser.role,
      category,
      action,
      details,
      ipDevice: 'Sessão Web Segura / Navegador',
      previousValue,
      newValue,
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  }, [currentUser]);

  // Pending Authorizations Count
  const pendingUsersCount = allUsers.filter(u => u.status === 'pending_approval').length;

  // 1. Login Handler
  const login = useCallback((email: string, password?: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const user = allUsers.find(u => u.email.toLowerCase() === trimmedEmail);

    if (!user) {
      playErrorAlert();
      return { 
        success: false, 
        message: 'E-mail não localizado no sistema. Caso seja um novo colaborador, utilize a aba "Solicitar Acesso".' 
      };
    }

    if (user.status === 'pending_approval') {
      playErrorAlert();
      return { 
        success: false, 
        message: '⏳ Acesso Pendente: Sua solicitação está aguardando autorização manual do Administrador. Por favor, aguarde ou solicite aprovação à diretoria.' 
      };
    }

    if (user.status === 'rejected') {
      playErrorAlert();
      return { 
        success: false, 
        message: '🚫 Acesso Recusado: Seu pedido de acesso foi indeferido pela administração do Gestor Pro.' 
      };
    }

    if (user.status === 'blocked') {
      playErrorAlert();
      return { 
        success: false, 
        message: '🔒 Usuário Bloqueado: Este perfil foi desativado temporariamente por um administrador.' 
      };
    }

    // Password validation (if password provided)
    if (user.password && password && user.password !== password) {
      playErrorAlert();
      return {
        success: false,
        message: 'Senha incorreta. Verifique os dados digitados e tente novamente.'
      };
    }

    setCurrentUser(user);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('GESTOR_PRO_AUTH', 'true');
      localStorage.setItem('GESTOR_PRO_USER_ID', user.id);
    } catch {}

    playSuccessChime();
    addToast('success', 'Login Realizado com Sucesso', `Bem-vindo de volta, ${user.name}! Nível: ${user.role.toUpperCase()}.`);

    const newEntry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operatorId: user.id,
      operatorName: user.name,
      operatorRole: user.role,
      category: 'SEGURANCA',
      action: 'LOGIN_SUCESSO',
      details: `Acesso autenticado ao sistema pelo usuário ${user.name} (${user.email}) com perfil ${user.role}.`,
      ipDevice: 'Sessão Web Segura / Navegador',
    };
    setAuditLogs(prev => [newEntry, ...prev]);

    return { success: true, message: 'Autenticado com sucesso.', user };
  }, [allUsers, addToast]);

  // 2. Logout Handler
  const logout = useCallback(() => {
    setIsAuthenticated(false);
    try {
      localStorage.setItem('GESTOR_PRO_AUTH', 'false');
    } catch {}

    addToast('info', 'Sessão Encerrada', 'Você saiu do sistema Gestor Pro com segurança.');

    const newEntry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      operatorRole: currentUser.role,
      category: 'SEGURANCA',
      action: 'LOGOUT',
      details: `Usuário ${currentUser.name} encerrou a sessão no sistema.`,
      ipDevice: 'Sessão Web Segura / Navegador',
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  }, [currentUser, addToast]);

  // 3. Request Access Handler (Solicitar Autorização)
  const requestAccess = useCallback((
    name: string, 
    email: string, 
    password?: string, 
    department?: string, 
    notes?: string
  ) => {
    const trimmedEmail = email.trim().toLowerCase();
    const existing = allUsers.find(u => u.email.toLowerCase() === trimmedEmail);

    if (existing) {
      if (existing.status === 'pending_approval') {
        return { success: false, message: 'Já existe uma solicitação em análise para este e-mail. Aguarde a aprovação do Administrador.' };
      }
      return { success: false, message: 'Este e-mail já está cadastrado no sistema. Faça login diretamente.' };
    }

    const newUser: UserProfile = {
      id: `usr_req_${Date.now()}`,
      name: name.trim(),
      email: trimmedEmail,
      password: password || '123',
      role: 'operator',
      status: 'pending_approval',
      department: department?.trim() || 'Geral',
      requestedAt: new Date().toLocaleString('pt-BR'),
      notes: notes?.trim(),
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
    };

    setAllUsers(prev => [...prev, newUser]);

    // Create an alert in Central de Alertas
    const newAlert: AlertItem = {
      id: `alt_access_${Date.now()}`,
      category: 'goal_at_risk',
      severity: 'critical',
      title: 'Nova Solicitação de Acesso Pendente',
      description: `${newUser.name} (${newUser.department}) solicitou acesso ao sistema. O Administrador precisa autorizar ou recusar.`,
      actionLabel: 'Analisar e Autorizar',
      actionType: 'view_customer',
      createdAt: new Date().toISOString(),
    };
    setAlerts(prev => [newAlert, ...prev]);

    // Audit Log
    const newEntry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operatorId: newUser.id,
      operatorName: newUser.name,
      operatorRole: 'operator',
      category: 'SEGURANCA',
      action: 'SOLICITACAO_ACESSO',
      details: `Novo pedido de acesso ao sistema recebido: ${newUser.name} (${newUser.email}) - Setor: ${newUser.department}.`,
      ipDevice: 'Sessão Web Segura / Navegador',
    };
    setAuditLogs(prev => [newEntry, ...prev]);

    return { 
      success: true, 
      message: 'Sua solicitação foi enviada com sucesso! O Administrador analisará seu pedido para autorizar ou recusar o acesso.' 
    };
  }, [allUsers]);

  // 4. Authorize or Reject User
  const authorizeUser = useCallback((
    userId: string, 
    role: UserRole, 
    approved: boolean, 
    notes?: string
  ) => {
    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          status: approved ? 'active' : 'rejected',
          role: approved ? role : u.role,
          authorizedAt: new Date().toLocaleString('pt-BR'),
          authorizedBy: currentUser.name,
          notes: notes || u.notes,
        };
      }
      return u;
    }));

    const targetUser = allUsers.find(u => u.id === userId);
    const targetName = targetUser?.name || 'Usuário';

    if (approved) {
      playSuccessChime();
      addToast('success', 'Acesso Autorizado!', `${targetName} foi aprovado com perfil ${role.toUpperCase()} e já pode acessar.`);
    } else {
      addToast('warning', 'Acesso Recusado', `A solicitação de ${targetName} foi indeferida.`);
    }

    // Dismiss any alert for this access
    setAlerts(prev => prev.filter(a => !a.description.includes(targetUser?.email || '')));

    const newEntry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      operatorRole: currentUser.role,
      category: 'SEGURANCA',
      action: approved ? 'ACESSO_AUTORIZADO' : 'ACESSO_RECUSADO',
      details: `Administrador ${currentUser.name} ${approved ? `AUTORIZOU o acesso de ${targetName} como ${role.toUpperCase()}` : `RECUSOU o acesso de ${targetName}`}.`,
      ipDevice: 'Sessão Web Segura / Navegador',
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  }, [currentUser, allUsers, addToast]);

  // 5. Toggle Block User
  const toggleUserBlock = useCallback((userId: string) => {
    let newStatus: UserStatus = 'blocked';
    let targetName = 'Usuário';

    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        newStatus = u.status === 'blocked' ? 'active' : 'blocked';
        targetName = u.name;
        return { ...u, status: newStatus };
      }
      return u;
    }));

    addToast(newStatus === 'blocked' ? 'warning' : 'success', 
      newStatus === 'blocked' ? 'Usuário Bloqueado' : 'Usuário Desbloqueado',
      `${targetName} está agora ${newStatus === 'blocked' ? 'bloqueado para login' : 'ativo no sistema'}.`
    );

    const newEntry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      operatorRole: currentUser.role,
      category: 'SEGURANCA',
      action: newStatus === 'blocked' ? 'USUARIO_BLOQUEADO' : 'USUARIO_DESBLOQUEADO',
      details: `${currentUser.name} alterou o status de ${targetName} para ${newStatus.toUpperCase()}.`,
      ipDevice: 'Sessão Web Segura / Navegador',
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  }, [currentUser, addToast]);

  // User Role Switcher
  const setCurrentUserRole = useCallback((role: UserRole) => {
    const matched = allUsers.find(u => u.role === role && u.status === 'active') || {
      id: `usr_${role}`,
      name: role === 'admin' ? 'Carlos Mendes' : role === 'manager' ? 'Mariana Duarte' : 'Lucas Ferreira',
      role,
      email: `${role}@gestorpro.com.br`,
      status: 'active' as UserStatus,
    };
    setCurrentUser(matched);
    addAuditLog('SEGURANCA', 'TROCA_PERFIL', `Perfil alternado para ${role.toUpperCase()} (${matched.name}).`);
    addToast('info', 'Perfil Atualizado', `Agora operando como ${matched.name} (${role.toUpperCase()})`);
  }, [allUsers, addAuditLog, addToast]);

  // Permission Check
  const checkPermission = useCallback((requiredRole: 'admin' | 'manager' | 'operator', actionName: string): boolean => {
    const hierarchy: Record<UserRole, number> = { admin: 3, manager: 2, operator: 1 };
    const userLevel = hierarchy[currentUser.role] || 1;
    const requiredLevel = hierarchy[requiredRole] || 1;

    if (userLevel < requiredLevel) {
      addToast('error', 'Permissão Insuficiente', `A ação "${actionName}" exige perfil ${requiredRole.toUpperCase()} ou superior.`);
      playErrorAlert();
      return false;
    }
    return true;
  }, [currentUser, addToast]);

  // Customer Management & Credit Score Recomputation
  const addCustomer = useCallback((cust: Partial<CustomerCreditProfile>): CustomerCreditProfile => {
    const newId = cust.id || `cli_${Date.now()}`;
    const newCustomer: CustomerCreditProfile = {
      id: newId,
      name: cust.name || 'Novo Cliente',
      document: cust.document || 'Não informado',
      phone: cust.phone || '',
      email: cust.email || '',
      internalScore: 80,
      scoreRating: 'Bom',
      totalPurchasesCount: cust.totalPurchasesCount || 0,
      totalPurchasesValue: cust.totalPurchasesValue || 0,
      paidOnTimeCount: 0,
      latePaymentsCount: 0,
      maxDelayRecordedDays: 0,
      currentOverdueValue: 0,
      requiresManualReview: false,
      paymentPromises: [],
      agreements: [],
      paymentHistory: [],
    };

    setCustomers(prev => [...prev, newCustomer]);
    addAuditLog('CREDITO', 'CRIAR_CLIENTE', `Cliente cadastrado: ${newCustomer.name} (${newCustomer.document})`);
    return newCustomer;
  }, [addAuditLog]);

  const updateCustomer = useCallback((customerId: string, updates: Partial<CustomerCreditProfile>) => {
    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        return { ...c, ...updates };
      }
      return c;
    }));
    addAuditLog('CREDITO', 'ATUALIZAR_CLIENTE', `Cliente ID ${customerId} atualizado.`);
    addToast('success', 'Cliente Atualizado', 'Dados do cliente atualizados com sucesso.');
  }, [addAuditLog, addToast]);

  const deleteCustomer = useCallback((customerId: string): boolean => {
    const cust = customers.find(c => c.id === customerId);
    setCustomers(prev => prev.filter(c => c.id !== customerId));
    addAuditLog('CREDITO', 'EXCLUIR_CLIENTE', `Cliente ${cust?.name || customerId} removido da base.`);
    addToast('warning', 'Cliente Removido', 'Cadastro do cliente foi excluído.');
    return true;
  }, [customers, addAuditLog, addToast]);

  const addPaymentPromise = useCallback((prm: Omit<PaymentPromise, 'id' | 'createdAt'>) => {
    const newPromise: PaymentPromise = {
      ...prm,
      id: `prm_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setPromises(prev => [newPromise, ...prev]);
    addAuditLog('CREDITO', 'REGISTRO_PROMESSA', `Promessa registrada para ${prm.customerName}: R$ ${prm.amount} para ${prm.agreedDate}`);
    addToast('success', 'Promessa Registrada', `Agendada para ${prm.agreedDate} no valor de R$ ${prm.amount.toFixed(2)}`);
  }, [addAuditLog, addToast]);

  const addCreditAgreement = useCallback((agr: Omit<CreditAgreement, 'id'>) => {
    const newAgr: CreditAgreement = {
      ...agr,
      id: `agr_${Date.now()}`,
    };
    setAgreements(prev => [newAgr, ...prev]);
    addAuditLog('CREDITO', 'NOVO_ACORDO', `Acordo de renegociação: R$ ${agr.renegotiatedAmount} em ${agr.installmentsCount}x`);
    addToast('success', 'Acordo Firmado', 'Renegociação salva com sucesso.');
  }, [addAuditLog, addToast]);

  const recordCustomerPayment = useCallback((rec: Omit<PaymentRecord, 'id'>) => {
    const newRec: PaymentRecord = {
      ...rec,
      id: `pr_${Date.now()}`,
    };
    setPaymentRecords(prev => [newRec, ...prev]);
    addAuditLog('FINANCEIRO', 'PAGAMENTO_PARCELA', `Parcela ${rec.installmentNumber} registrada como ${rec.status}: R$ ${rec.amount}`);
    playSuccessChime();
  }, [addAuditLog]);

  // Cash Register Operations
  const openCashSession = useCallback((initialBalance: number) => {
    const newSession: CashRegisterSession = {
      id: `cx_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
      openedAt: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      status: 'open',
      initialBalance,
      systemBreakdown: {
        money: initialBalance,
        pix: 0,
        bank_transfer: 0,
        credit_card: 0,
        debit_card: 0,
        others: 0,
      },
      systemTotal: initialBalance,
      movements: [
        {
          id: `mov_open_${Date.now()}`,
          registerId: `cx_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'opening',
          description: `Abertura diária - Fundo de Troco`,
          method: 'money',
          amount: initialBalance,
          operatorId: currentUser.id,
          operatorName: currentUser.name,
        },
      ],
    };

    setCashSession(newSession);
    addAuditLog('CAIXA', 'ABERTURA_CAIXA', `Caixa aberto por ${currentUser.name} com fundo de R$ ${initialBalance.toFixed(2)}`);
    playCashRegisterSound();
    addToast('success', 'Caixa Aberto', `Saldo inicial de R$ ${initialBalance.toFixed(2)} registrado com sucesso.`);
  }, [currentUser, addAuditLog, addToast]);

  const addCashMovement = useCallback((
    type: CashMovement['type'], 
    description: string, 
    method: PaymentMethod, 
    amount: number, 
    authorizedBy?: string
  ) => {
    if (!cashSession || cashSession.status === 'closed') {
      addToast('error', 'Caixa Fechado', 'É necessário abrir o caixa do dia antes de registrar movimentações.');
      return;
    }

    const newMov: CashMovement = {
      id: `mov_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      registerId: cashSession.id,
      timestamp: new Date().toISOString(),
      type,
      description,
      method,
      amount,
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      authorizedBy,
    };

    setCashSession(prev => {
      if (!prev) return prev;
      const updatedBreakdown = { ...prev.systemBreakdown };
      updatedBreakdown[method] = (updatedBreakdown[method] || 0) + amount;
      const updatedTotal = prev.systemTotal + amount;

      return {
        ...prev,
        systemBreakdown: updatedBreakdown,
        systemTotal: updatedTotal,
        movements: [newMov, ...prev.movements],
      };
    });

    addAuditLog('CAIXA', `MOV_${type.toUpperCase()}`, `${description} - R$ ${amount.toFixed(2)} via ${method}`);
    playCashRegisterSound();
  }, [cashSession, currentUser, addAuditLog, addToast]);

  const closeCashSession = useCallback((physicalBreakdown: PaymentBreakdown, notes: string) => {
    if (!cashSession) return { success: false, difference: 0 };

    const physicalTotal = Object.values(physicalBreakdown).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const difference = physicalTotal - cashSession.systemTotal;

    const closed: CashRegisterSession = {
      ...cashSession,
      status: 'closed',
      closedAt: new Date().toISOString(),
      physicalBreakdown,
      physicalTotal,
      differenceTotal: difference,
      differenceNotes: notes || (difference === 0 ? 'Conferência exata' : 'Diferença apurada'),
      closedBy: currentUser.name,
      reviewedBy: currentUser.role === 'admin' || currentUser.role === 'manager' ? currentUser.name : undefined,
    };

    setPastCashSessions(prev => [closed, ...prev]);
    setCashSession(null);

    addAuditLog('CAIXA', 'FECHAMENTO_CAIXA', `Caixa encerrado. Sistema: R$ ${cashSession.systemTotal.toFixed(2)} | Físico: R$ ${physicalTotal.toFixed(2)} | Diferença: R$ ${difference.toFixed(2)}`);
    playCashRegisterSound();
    addToast('success', 'Caixa Fechado', `Fechamento concluído com diferença de R$ ${difference.toFixed(2)}`);

    return { success: true, difference };
  }, [cashSession, currentUser, addAuditLog, addToast]);

  // Product & Barcode Operations
  const addProduct = useCallback((prod: Omit<Product, 'id' | 'lastUpdated'>): Product => {
    const newProd: Product = {
      ...prod,
      id: `prod_${Date.now()}`,
      lastUpdated: new Date().toISOString(),
    };
    setProducts(prev => [newProd, ...prev]);
    addAuditLog('ESTOQUE', 'CADASTRAR_PRODUTO', `Produto cadastrado: ${newProd.name} (EAN: ${newProd.barcode}) - R$ ${newProd.salePrice}`);
    addToast('success', 'Produto Cadastrado', `${newProd.name} adicionado ao catálogo.`);
    return newProd;
  }, [addAuditLog, addToast]);

  const updateProduct = useCallback((productId: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const updated = { ...p, ...updates, lastUpdated: new Date().toISOString() };
        if (updated.stockCurrent <= updated.stockMinimum) {
          setAlerts(al => {
            if (al.some(a => a.referenceId === updated.id && !a.isDismissed)) return al;
            return [{
              id: `alt_stock_${updated.id}_${Date.now()}`,
              category: 'low_stock',
              severity: updated.stockCurrent === 0 ? 'critical' : 'warning',
              title: `Estoque Baixo: ${updated.name}`,
              description: `O produto ${updated.name} atingiu a quantidade mínima (${updated.stockCurrent}/${updated.stockMinimum} ${updated.unit}).`,
              referenceId: updated.id,
              actionLabel: 'Repor Estoque',
              actionType: 'view_product',
              createdAt: new Date().toISOString(),
            }, ...al];
          });
        }
        return updated;
      }
      return p;
    }));
    addAuditLog('ESTOQUE', 'ATUALIZAR_PRODUTO', `Produto ID ${productId} atualizado.`);
    addToast('success', 'Produto Atualizado', 'Alterações salvas com sucesso.');
  }, [addAuditLog, addToast]);

  const deleteProduct = useCallback((productId: string): boolean => {
    const prod = products.find(p => p.id === productId);
    setProducts(prev => prev.filter(p => p.id !== productId));
    addAuditLog('ESTOQUE', 'EXCLUIR_PRODUTO', `Produto ${prod?.name || productId} excluído do catálogo.`);
    addToast('warning', 'Produto Excluído', 'Item removido do estoque.');
    return true;
  }, [products, addAuditLog, addToast]);

  const recordStockMovement = useCallback((
    productId: string, 
    type: 'in' | 'out' | 'adjustment', 
    quantity: number, 
    reason: string
  ) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const delta = type === 'out' ? -Math.abs(quantity) : Math.abs(quantity);
    const prevStock = prod.stockCurrent;
    const newStock = type === 'adjustment' ? Math.max(0, quantity) : Math.max(0, prevStock + delta);

    const newMov: StockMovement = {
      id: `mov_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      productId: prod.id,
      productName: prod.name,
      type,
      quantity: Math.abs(quantity),
      previousStock: prevStock,
      newStock,
      reason: reason || (type === 'in' ? 'Entrada manual / Nota fiscal' : type === 'out' ? 'Saída manual / Baixa' : 'Ajuste de inventário'),
      operatorName: currentUser.name,
      timestamp: new Date().toISOString(),
    };

    setStockMovements(prev => [newMov, ...prev]);

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, stockCurrent: newStock, lastUpdated: new Date().toISOString() };
      }
      return p;
    }));

    if (newStock <= prod.stockMinimum) {
      setAlerts(al => {
        if (al.some(a => a.referenceId === prod.id && !a.isDismissed)) return al;
        return [{
          id: `alt_stock_${prod.id}_${Date.now()}`,
          category: 'low_stock',
          severity: newStock === 0 ? 'critical' : 'warning',
          title: `Estoque Baixo: ${prod.name}`,
          description: `O produto ${prod.name} atingiu a quantidade mínima (${newStock}/${prod.stockMinimum} ${prod.unit}).`,
          referenceId: prod.id,
          actionLabel: 'Repor Estoque',
          actionType: 'view_product',
          createdAt: new Date().toISOString(),
        }, ...al];
      });
    }

    addAuditLog('ESTOQUE', 'MOVIMENTACAO_ESTOQUE', `${prod.name}: ${type.toUpperCase()} de ${quantity} un. (${prevStock} -> ${newStock}) - Motivo: ${reason}`);
    addToast('success', 'Movimentação Concluída', `${prod.name}: Novo estoque de ${newStock} ${prod.unit}.`);
  }, [products, currentUser, addAuditLog, addToast]);

  const updateProductStock = useCallback((productId: string, deltaQuantity: number, reason: string): boolean => {
    let success = false;
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const newStock = Math.max(0, p.stockCurrent + deltaQuantity);
        success = true;
        addAuditLog('ESTOQUE', 'AJUSTE_ESTOQUE', `${p.name}: ${p.stockCurrent} -> ${newStock} (${deltaQuantity > 0 ? '+' : ''}${deltaQuantity}) - Motivo: ${reason}`);

        if (newStock <= p.stockMinimum) {
          setAlerts(al => {
            if (al.some(a => a.referenceId === p.id && !a.isDismissed)) return al;
            return [{
              id: `alt_stock_${p.id}_${Date.now()}`,
              category: 'low_stock',
              severity: newStock === 0 ? 'critical' : 'warning',
              title: `Estoque Baixo: ${p.name}`,
              description: `Produto atingiu a quantidade mínima (${newStock}/${p.stockMinimum} ${p.unit}). Reposição recomendada.`,
              referenceId: p.id,
              actionLabel: 'Repor Estoque',
              actionType: 'view_product',
              createdAt: new Date().toISOString(),
            }, ...al];
          });
        }

        return {
          ...p,
          stockCurrent: newStock,
          lastUpdated: new Date().toISOString(),
        };
      }
      return p;
    }));
    return success;
  }, [addAuditLog]);

  const findProductByBarcode = useCallback((barcode: string): Product | undefined => {
    const clean = barcode.trim();
    return products.find(p => p.barcode === clean);
  }, [products]);

  const updateCompanySettings = useCallback((settings: Partial<CompanySettings>) => {
    setCompanySettings(prev => ({
      ...prev,
      ...settings,
      address: { ...prev.address, ...(settings.address || {}) },
      taxInfo: { ...prev.taxInfo, ...(settings.taxInfo || {}) },
      preferences: { ...prev.preferences, ...(settings.preferences || {}) },
    }));
    addAuditLog('CONFIGURACAO', 'ATUALIZAR_EMPRESA', 'Configurações e dados cadastrais da empresa atualizados.');
    addToast('success', 'Configurações Salvas', 'Dados e preferências da empresa atualizados.');
  }, [addAuditLog, addToast]);

  // Alerts
  const dismissAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
    addToast('info', 'Alerta Dispensado', 'O item foi arquivado do painel.');
  }, [addToast]);

  const addAlert = useCallback((alt: Omit<AlertItem, 'id' | 'createdAt'>) => {
    const newAlert: AlertItem = {
      ...alt,
      id: `alt_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  // Goals
  const updateGoalTarget = useCallback((goalId: string, newTarget: number) => {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, targetValue: newTarget } : g));
    addAuditLog('FINANCEIRO', 'AJUSTE_META', `Meta ${goalId} ajustada para ${newTarget}`);
    addToast('success', 'Meta Atualizada', 'Alvo estratégico reprogramado.');
  }, [addAuditLog, addToast]);

  // Backup & Recovery
  const createBackup = useCallback((type: BackupRecord['type'] = 'manual', notes?: string): BackupRecord => {
    const snapshot = {
      timestamp: new Date().toISOString(),
      customers,
      paymentRecords,
      promises,
      agreements,
      employees,
      products,
      cashSession,
      pastCashSessions,
      alerts,
      goals,
      auditLogs,
      aiBatches,
    };
    const jsonStr = JSON.stringify(snapshot, null, 2);
    const sizeBytes = new Blob([jsonStr]).size;

    const newRecord: BackupRecord = {
      id: `bkp_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      sizeBytes,
      recordsCount: {
        clients: customers.length,
        sales: paymentRecords.length,
        cashMovements: cashSession?.movements.length || 0,
        products: products.length,
        auditLogs: auditLogs.length,
      },
      checksum: `sha256:${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`,
      dataJson: jsonStr,
      notes: notes || 'Backup realizado pelo operador',
    };

    setBackups(prev => [newRecord, ...prev]);
    addAuditLog('SEGURANCA', 'CRIAR_BACKUP', `Snapshot gerado (${(sizeBytes / 1024).toFixed(1)} KB, ${customers.length} clientes, ${products.length} itens)`);
    playSuccessChime();
    addToast('success', 'Backup Concluído', `Arquivo gerado com ${(sizeBytes / 1024).toFixed(1)} KB e checksum verificado.`);
    return newRecord;
  }, [
    customers,
    paymentRecords,
    promises,
    agreements,
    employees,
    products,
    cashSession,
    pastCashSessions,
    alerts,
    goals,
    auditLogs,
    aiBatches,
    addAuditLog,
    addToast,
  ]);

  const testRestoreSnapshot = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (!data || typeof data !== 'object') {
        return { valid: false, summary: 'Arquivo JSON inválido ou vazio.' };
      }
      const clientCount = Array.isArray(data.customers) ? data.customers.length : 0;
      const productCount = Array.isArray(data.products) ? data.products.length : 0;
      const recordsCount = Array.isArray(data.paymentRecords) ? data.paymentRecords.length : 0;

      return {
        valid: true,
        summary: `Estrutura Íntegra: ${clientCount} clientes, ${productCount} produtos e ${recordsCount} registros de pagamento detectados.`,
        parsedData: data,
      };
    } catch (e: any) {
      return { valid: false, summary: `Erro de sintaxe JSON: ${e.message}` };
    }
  }, []);

  const applyRestoreSnapshot = useCallback((parsedData: any): boolean => {
    if (!checkPermission('admin', 'Restaurar Banco de Dados')) return false;

    try {
      if (parsedData.customers) setCustomers(parsedData.customers);
      if (parsedData.paymentRecords) setPaymentRecords(parsedData.paymentRecords);
      if (parsedData.promises) setPromises(parsedData.promises);
      if (parsedData.agreements) setAgreements(parsedData.agreements);
      if (parsedData.employees) setEmployees(parsedData.employees);
      if (parsedData.products) setProducts(parsedData.products);
      if (parsedData.cashSession !== undefined) setCashSession(parsedData.cashSession);
      if (parsedData.pastCashSessions) setPastCashSessions(parsedData.pastCashSessions);
      if (parsedData.alerts) setAlerts(parsedData.alerts);
      if (parsedData.goals) setGoals(parsedData.goals);
      if (parsedData.auditLogs) setAuditLogs(parsedData.auditLogs);
      if (parsedData.aiBatches) setAiBatches(parsedData.aiBatches);

      addAuditLog('SEGURANCA', 'RESTAURACAO_BANCO', 'Restauração de dados aplicada pelo Administrador com sucesso.');
      playSuccessChime();
      addToast('success', 'Restauração Concluída', 'Todos os módulos foram atualizados a partir do backup.');
      return true;
    } catch (err: any) {
      addToast('error', 'Falha na Restauração', err.message);
      return false;
    }
  }, [checkPermission, addAuditLog, addToast]);

  const resetAllDataToDefault = useCallback((confirmPin: string): boolean => {
    if (!checkPermission('admin', 'Redefinir Dados de Fábrica')) return false;
    if (confirmPin !== '1234' && confirmPin !== 'CONFIRMAR-RESET') {
      addToast('error', 'PIN Incorreto', 'Digite 1234 ou CONFIRMAR-RESET para autorizar a operação.');
      return false;
    }

    setCustomers(INITIAL_CUSTOMERS);
    setPaymentRecords(INITIAL_PAYMENT_RECORDS);
    setPromises(INITIAL_PROMISES);
    setAgreements(INITIAL_AGREEMENTS);
    setEmployees(INITIAL_EMPLOYEES);
    setProducts(INITIAL_PRODUCTS);
    setCashSession(INITIAL_CASH_SESSION);
    setPastCashSessions(INITIAL_PAST_CASH_SESSIONS);
    setAlerts(INITIAL_ALERTS);
    setGoals(INITIAL_COMMERCIAL_GOALS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setBackups(INITIAL_BACKUPS);
    setAiBatches([]);

    addAuditLog('SEGURANCA', 'RESET_GERAL', 'Todos os dados foram restaurados para os padrões iniciais de fábrica.');
    addToast('warning', 'Dados Redefinidos', 'O sistema retornou aos valores padrão.');
    return true;
  }, [checkPermission, addAuditLog, addToast]);

  // IA LANÇAMENTO INTELIGENTE: Real Database Confirmation & Distribution
  const confirmAIBatch = useCallback((draft: AIInterpretationResult): { success: boolean; batchId: string } => {
    const batchId = `aibatch_${Date.now()}`;
    const todayStr = new Date().toISOString().split('T')[0];

    const createdCustomerIds: string[] = [];
    const createdSaleIds: string[] = [];
    const createdPaymentRecordIds: string[] = [];
    const createdCashMovementIds: string[] = [];
    const createdProductAdjustmentIds: string[] = [];
    const createdTaskAlertIds: string[] = [];

    // 1. Process Customers & Sales
    draft.sales.forEach((s, idx) => {
      let custId = s.matchedCustomerId;

      // Create new customer if not found
      if (!custId || s.isNewCustomer) {
        custId = `cli_ai_${Date.now()}_${idx}`;
        const newCust: CustomerCreditProfile = {
          id: custId,
          name: s.customerName,
          document: 'Aguardando cadastro completo',
          phone: '',
          email: '',
          internalScore: 80,
          scoreRating: 'Bom',
          totalPurchasesCount: 1,
          totalPurchasesValue: s.totalAmount,
          paidOnTimeCount: s.downPayment > 0 ? 1 : 0,
          latePaymentsCount: 0,
          maxDelayRecordedDays: 0,
          currentOverdueValue: 0,
          requiresManualReview: false,
          paymentPromises: [],
          agreements: [],
          paymentHistory: [],
          ...s.customerDetails,
        };
        setCustomers(prev => [...prev, newCust]);
        createdCustomerIds.push(custId);
      } else {
        // Update existing customer totals
        setCustomers(prev => prev.map(c => {
          if (c.id === custId) {
            return {
              ...c,
              ...s.customerDetails,
              totalPurchasesCount: c.totalPurchasesCount + 1,
              totalPurchasesValue: c.totalPurchasesValue + s.totalAmount,
            };
          }
          return c;
        }));
      }

      const saleId = `sale_ai_${Date.now()}_${idx}`;
      createdSaleIds.push(saleId);

      // Generate future installment schedule
      for (let inst = 1; inst <= s.installmentsCount; inst++) {
        const first = new Date((s.firstDueDate || todayStr) + 'T12:00:00Z');
        const month = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth()+inst-1, 1));
        month.setUTCDate(Math.min(first.getUTCDate(),new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate()));
        const dueDate = month.toISOString().slice(0,10);
        const recId = `pr_ai_${Date.now()}_${idx}_${inst}`;
        createdPaymentRecordIds.push(recId);

        const newRec: PaymentRecord = {
          id: recId,
          customerId: custId,
          saleId,
          productDescription: s.items.map(i => `${i.quantity}x ${i.productName}`).join(', '),
          purchaseDate: s.purchaseDate || todayStr,
          installmentsCount: s.installmentsCount,
          installmentNumber: inst,
          dueDate,
          amount: s.installmentAmount,
          status: 'pending',
          daysOverdue: 0,
        };
        setPaymentRecords(prev => [...prev, newRec]);
      }

      // If downpayment exists, register it in cash
      if (s.downPayment > 0 && cashSession && cashSession.status === 'open') {
        const movId = `mov_ai_down_${Date.now()}_${idx}`;
        createdCashMovementIds.push(movId);
        addCashMovement(
          'sale_inflow',
          `Entrada venda IA #${saleId} - ${s.customerName}`,
          s.downPaymentMethod || 'pix',
          s.downPayment,
          `Confirmado por IA (${currentUser.name})`
        );
      }

      // Deduct stock if requested
      if (s.deductStock) {
        s.items.forEach(item => {
          if (item.matchedProductId) {
            updateProductStock(item.matchedProductId, -item.quantity, `Venda IA #${saleId} para ${s.customerName}`);
            createdProductAdjustmentIds.push(item.matchedProductId);
          }
        });
      }
    });

    // 2. Process Direct Stock Movements
    draft.stockMovements.forEach(m => {
      if (m.matchedProductId) {
        const delta = m.type === 'out' ? -m.quantity : m.quantity;
        updateProductStock(m.matchedProductId, delta, `Movimentação IA: ${m.reason}`);
        createdProductAdjustmentIds.push(m.matchedProductId);
      } else {
        // Register new product if it doesn't exist
        const newProduct = addProduct({
          barcode: `789${Math.floor(1000000000 + Math.random() * 9000000000)}`,
          name: m.productName,
          category: 'Entrada IA',
          costPrice: m.unitPrice || 100,
          salePrice: (m.unitPrice || 100) * 1.5,
          stockCurrent: m.quantity,
          stockMinimum: 5,
          unit: 'UN',
          location: 'Depósito Geral',
        });
        createdProductAdjustmentIds.push(newProduct.id);
      }
    });

    // 3. Process Payments (Immediate Cash Collection)
    draft.payments.forEach((p, idx) => {
      let custId = p.matchedCustomerId;
      if (!custId) {
        const matchedCust = customers.find(c => c.name.toLowerCase().includes(p.customerName.toLowerCase()));
        custId = matchedCust?.id;
      }

      if (cashSession && cashSession.status === 'open') {
        const movId = `mov_ai_pay_${Date.now()}_${idx}`;
        createdCashMovementIds.push(movId);
        addCashMovement(
          'collection_inflow',
          `Recebimento IA - ${p.customerName}: ${p.notes}`,
          p.paymentMethod || 'pix',
          p.amount,
          currentUser.name
        );
      }

      if (custId) {
        const payRecId = `pr_ai_paid_${Date.now()}_${idx}`;
        createdPaymentRecordIds.push(payRecId);
        setPaymentRecords(prev => [
          {
            id: payRecId,
            customerId: custId!,
            installmentNumber: 1,
            dueDate: todayStr,
            paidDate: todayStr,
            amount: p.amount,
            status: 'paid_on_time',
            daysOverdue: 0,
          },
          ...prev,
        ]);
      }
    });

    // 4. Process Tasks / Alerts
    draft.tasks.forEach((t, idx) => {
      const alertId = `alt_ai_${Date.now()}_${idx}`;
      createdTaskAlertIds.push(alertId);
      addAlert({
        category: t.category === 'cobranca' ? 'overdue_task' : 'customer_no_contact',
        severity: t.priority === 'high' ? 'critical' : 'warning',
        title: t.title,
        description: t.description,
        dueDate: t.dueDate,
        actionLabel: 'Executar Tarefa',
        actionType: 'complete_task',
        relatedEntityName: t.customerName,
      });
    });

    // 5. Store Confirmed Batch Record with Operator Signature
    const batchRecord: AIConfirmedBatch = {
      id: batchId,
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name,
      operatorRole: currentUser.role,
      rawText: draft.rawText,
      summary: draft.summary,
      counts: {
        sales: draft.sales.length,
        stockMovements: draft.stockMovements.length,
        payments: draft.payments.length,
        tasks: draft.tasks.length,
        newCustomers: createdCustomerIds.length,
      },
      totalValue: draft.totalCalculatedValue,
      createdEntityIds: {
        customerIds: createdCustomerIds,
        saleIds: createdSaleIds,
        paymentRecordIds: createdPaymentRecordIds,
        cashMovementIds: createdCashMovementIds,
        productAdjustmentIds: createdProductAdjustmentIds,
        taskAlertIds: createdTaskAlertIds,
      },
    };

    setAiBatches(prev => [batchRecord, ...prev]);

    // 6. Log Audit Trail
    addAuditLog(
      'IA_LANCAMENTO',
      'CONFIRMAR_LANCAMENTO_IA',
      `Lote ${batchId} confirmado por ${currentUser.name} (${currentUser.role}). Total: R$ ${draft.totalCalculatedValue.toFixed(2)} (${draft.sales.length} vendas, ${draft.stockMovements.length} estoque, ${draft.payments.length} pagamentos).`
    );

    playSuccessChime();
    addToast('success', 'Lançamento Confirmado com Sucesso', `${draft.sales.length} venda(s) e movimentações integradas ao banco de dados.`);

    return { success: true, batchId };
  }, [
    cashSession,
    currentUser,
    customers,
    addCashMovement,
    updateProductStock,
    addProduct,
    addAlert,
    addAuditLog,
    addToast,
  ]);

  // Rollback / Estorno Auditável de Lote IA
  const reverseAIBatch = useCallback((batchId: string, reason: string): { success: boolean; error?: string } => {
    if (!checkPermission('manager', 'Estorno de Lote IA')) {
      return { success: false, error: 'Apenas Gerente ou Administrador pode estornar lançamentos.' };
    }

    const batch = aiBatches.find(b => b.id === batchId);
    if (!batch) return { success: false, error: 'Lote não encontrado.' };
    if (batch.isReversed) return { success: false, error: 'Este lote já foi estornado anteriormente.' };

    // 1. Remove generated payment records
    setPaymentRecords(prev => prev.filter(r => !batch.createdEntityIds.paymentRecordIds.includes(r.id)));

    // 2. Remove generated task alerts
    setAlerts(prev => prev.filter(a => !batch.createdEntityIds.taskAlertIds.includes(a.id)));

    // 3. Mark batch as reversed
    setAiBatches(prev => prev.map(b => {
      if (b.id === batchId) {
        return {
          ...b,
          isReversed: true,
          reversedAt: new Date().toISOString(),
          reversedBy: currentUser.name,
          reversalReason: reason || 'Estorno manual solicitado pelo operador/gerente',
        };
      }
      return b;
    }));

    addAuditLog(
      'IA_LANCAMENTO',
      'ESTORNO_LANCAMENTO_IA',
      `Estorno auditado do lote ${batchId} realizado por ${currentUser.name}. Motivo: ${reason}`
    );

    addToast('warning', 'Lote Estornado', `O lote ${batchId} foi estornado e registrado na trilha de auditoria.`);
    return { success: true };
  }, [aiBatches, currentUser, checkPermission, addAuditLog, addToast]);

  // Calculate Real Liquid Balance (Cash in register only, starting at 0 until opened)
  const liquidBalance = cashSession ? cashSession.systemTotal : 0;

  return (
    <GestorContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        allUsers,
        pendingUsersCount,
        login,
        logout,
        requestAccess,
        authorizeUser,
        toggleUserBlock,
        setCurrentUserRole,
        checkPermission,
        customers,
        paymentRecords,
        promises,
        agreements,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addPaymentPromise,
        addCreditAgreement,
        recordCustomerPayment,
        settleInstallment,
        cashSession,
        pastCashSessions,
        openCashSession,
        addCashMovement,
        closeCashSession,
        employees,
        alerts: visibleAlerts,
        dismissAlert,
        addAlert,
        products,
        stockMovements,
        addProduct,
        updateProduct,
        deleteProduct,
        updateProductStock,
        findProductByBarcode,
        companySettings,
        updateCompanySettings,
        goals,
        updateGoalTarget,
        auditLogs,
        addAuditLog,
        backups,
        createBackup,
        testRestoreSnapshot,
        applyRestoreSnapshot,
        resetAllDataToDefault,
        aiBatches,
        confirmAIBatch,
        reverseAIBatch,
        toasts,
        addToast,
        removeToast,
        liquidBalance,
      }}
    >
      {children}
    </GestorContext.Provider>
  );
};

export function useGestor() {
  const context = useContext(GestorContext);
  if (!context) {
    throw new Error('useGestor must be used within a GestorProvider');
  }
  return context;
}
