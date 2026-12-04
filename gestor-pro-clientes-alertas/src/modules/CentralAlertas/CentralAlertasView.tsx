import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  Package, 
  Clock, 
  DollarSign, 
  MessageCircle, 
  ExternalLink, 
  Check, 
  X,
  Target,
  Smartphone,
  Send,
  Zap,
  Timer
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { AlertCategory, AlertSeverity, AlertItem } from '../../types/gestor';
import { 
  registerPushServiceWorker, 
  getPushSubscriptionState, 
  subscribeToPushNotifications, 
  triggerPushAlert 
} from '../../utils/pushNotifications';

interface CentralAlertasViewProps {
  onNavigateToCredit: () => void;
  onNavigateToGoals: () => void;
  onNavigateToStock?: () => void;
}

export const CentralAlertasView: React.FC<CentralAlertasViewProps> = ({
  onNavigateToCredit,
  onNavigateToGoals,
  onNavigateToStock,
}) => {
  const { alerts, dismissAlert, addToast, products, addAlert, companySettings } = useGestor();
  const [severityFilter, setSeverityFilter] = useState<'ALL' | AlertSeverity>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | AlertCategory>('ALL');

  // User-defined minimum stock monitoring state
  const [userStockThreshold, setUserStockThreshold] = useState<number>(() => {
    return companySettings?.preferences?.defaultStockMinimum || 5;
  });

  // Push Notifications State
  const [pushState, setPushState] = useState<{
    isSupported: boolean;
    permission: NotificationPermission;
    isSubscribed: boolean;
  }>({
    isSupported: false,
    permission: 'default',
    isSubscribed: false,
  });
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);

  // Initialize service worker and check push status
  useEffect(() => {
    registerPushServiceWorker();
    getPushSubscriptionState().then(setPushState);
  }, []);

  // Countdown timer for testing with app closed
  useEffect(() => {
    if (countdownSeconds === null) return;
    if (countdownSeconds <= 0) {
      setCountdownSeconds(null);
      return;
    }
    const timer = setTimeout(() => {
      setCountdownSeconds(prev => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdownSeconds]);

  const filteredAlerts = alerts.filter(alt => {
    const matchesSev = severityFilter === 'ALL' || alt.severity === severityFilter;
    const matchesCat = categoryFilter === 'ALL' || alt.category === categoryFilter;
    return matchesSev && matchesCat;
  });

  const criticalCount = alerts.filter(a => a.severity === 'critical').length;
  const warningCount = alerts.filter(a => a.severity === 'warning').length;
  const infoCount = alerts.filter(a => a.severity === 'info').length;

  const handleEnablePush = async () => {
    setIsSubscribing(true);
    const res = await subscribeToPushNotifications();
    setIsSubscribing(false);

    if (res.success) {
      setPushState(prev => ({ ...prev, permission: 'granted', isSubscribed: true }));
      addToast('success', 'Push Notificações Ativadas!', 'Seu dispositivo receberá alertas críticos mesmo com o aplicativo fechado.');
    } else {
      addToast('error', 'Falha ao Ativar Push', res.error || 'Não foi possível registrar o Service Worker.');
    }
  };

  const handleTestDelayedPush = async () => {
    if (pushState.permission !== 'granted') {
      const subRes = await subscribeToPushNotifications();
      if (!subRes.success) {
        addToast('warning', 'Permissão Necessária', 'Autorize o envio de notificações para testar o alerta push.');
        return;
      }
      setPushState(prev => ({ ...prev, permission: 'granted', isSubscribed: true }));
    }

    const firstCritical = alerts.find(a => a.severity === 'critical') || alerts[0];
    const alertTitle = firstCritical ? firstCritical.title : '⚠️ Alerta Crítico - Gestor Pro';
    const alertBody = firstCritical ? firstCritical.description : 'Auto Mecânica São Jorge possui parcela vencida há 51 dias.';

    const delay = 5;
    setCountdownSeconds(delay);

    const res = await triggerPushAlert({
      title: `[Gestor Pro] ${alertTitle}`,
      body: alertBody,
      alertId: firstCritical?.id,
      category: firstCritical?.category,
      delaySeconds: delay,
    });

    addToast('info', 'Teste em Andamento', `Feche ou minimize o aplicativo! O alerta chegará em ${delay} segundos.`);
  };

  const handleSendSingleAlertPush = async (alertItem: AlertItem) => {
    if (pushState.permission !== 'granted') {
      await handleEnablePush();
    }

    const res = await triggerPushAlert({
      title: `🚨 ${alertItem.title}`,
      body: alertItem.description,
      alertId: alertItem.id,
      category: alertItem.category,
      delaySeconds: 0,
    });

    if (res.success) {
      addToast('success', 'Notificação Enviada', 'Alerta push despachado via Service Worker.');
    } else {
      addToast('warning', 'Aviso Push', res.message);
    }
  };

  const openCollection = (item: AlertItem, channel: 'whatsapp' | 'sms') => {
    const raw = (item.actionPayload || '').replace(/\D/g, '');
    const phone = raw.length === 10 || raw.length === 11 ? `55${raw}` : raw;
    if (!/^55\d{10,11}$/.test(phone)) {
      addToast('warning', 'Telefone necessário', 'Confira o telefone do cliente antes de cobrar.');
      return;
    }
    const amount = typeof item.amount === 'number' ? ` Valor: ${item.amount.toLocaleString('pt-BR', {style:'currency',currency:'BRL'})}.` : '';
    const due = item.dueDate ? ` Vencimento: ${item.dueDate}.` : '';
    const draft = window.prompt('Confira e edite a mensagem antes de abrir o aplicativo:', `Olá${item.relatedEntityName ? `, ${item.relatedEntityName}` : ''}! Gostaríamos de lembrar sobre sua parcela.${amount}${due} Se já pagou, desconsidere. Obrigado!`);
    if (!draft?.trim()) return;
    const body = encodeURIComponent(draft.trim());
    if (channel === 'whatsapp') window.open(`https://wa.me/${phone}?text=${body}`, '_blank', 'noopener,noreferrer');
    else window.location.href = `sms:+${phone}?body=${body}`;
    addToast('info', 'Mensagem preparada', 'Confirme o envio no aplicativo de mensagens.');
  };

  const handleAction = (alertItem: AlertItem) => {
    if (alertItem.actionType === 'whatsapp') {
      onNavigateToCredit();
    } else if (alertItem.actionType === 'view_product') {
      if (onNavigateToStock) {
        onNavigateToStock();
      } else {
        onNavigateToCredit();
      }
    } else if (alertItem.actionType === 'view_customer') {
      onNavigateToCredit();
    } else if (alertItem.actionType === 'pay_bill') {
      dismissAlert(alertItem.id);
      addToast('success', 'Conta Paga', 'Pagamento da fatura confirmado com sucesso.');
    } else if (alertItem.actionType === 'complete_task') {
      dismissAlert(alertItem.id);
      addToast('success', 'Tarefa Concluída', 'A pendência foi finalizada.');
    } else if (alertItem.actionType === 'dismiss') {
      onNavigateToGoals();
    }
  };

  // Real-time stock audit against user-defined minimum threshold
  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.stockCurrent <= userStockThreshold || p.stockCurrent <= p.stockMinimum);
  }, [products, userStockThreshold]);

  const handleScanAndNotifyStock = async () => {
    let newAlertsCount = 0;

    for (const prod of lowStockProducts) {
      const alreadyAlerted = alerts.some(
        a => a.category === 'low_stock' && a.title.includes(prod.name)
      );

      if (!alreadyAlerted) {
        newAlertsCount++;
        const isZero = prod.stockCurrent <= 0;
        addAlert({
          category: 'low_stock',
          severity: isZero ? 'critical' : 'warning',
          title: `Estoque ${isZero ? 'Esgotado' : 'Abaixo do Mínimo'}: ${prod.name}`,
          description: `Produto possui ${prod.stockCurrent} ${prod.unit || 'UN'} (Mínimo definido: ${userStockThreshold}). Reposição recomendada.`,
          actionLabel: 'Ver Produto / Repor',
          actionType: 'view_product',
          relatedEntityName: prod.name,
        });

        // Trigger push notification if enabled
        if (pushState.permission === 'granted') {
          await triggerPushAlert({
            title: `⚠️ Estoque Crítico: ${prod.name}`,
            body: `Apenas ${prod.stockCurrent} un em estoque. Nível atingiu a quantidade mínima definida (${userStockThreshold} un).`,
            category: 'low_stock',
          });
        }
      }
    }

    if (newAlertsCount > 0) {
      addToast('warning', 'Varredura Concluída', `${newAlertsCount} produto(s) abaixo da quantidade mínima geraram novos alertas.`);
    } else if (lowStockProducts.length > 0) {
      addToast('info', 'Estoque Monitorado', `Todos os ${lowStockProducts.length} itens críticos já possuem alertas ativos no painel.`);
    } else {
      addToast('success', 'Estoque 100% Regular', `Nenhum produto cadastrado está abaixo do nível mínimo de ${userStockThreshold} un.`);
    }
  };

  const severityBadges: Record<AlertSeverity, { bg: string; text: string; icon: React.FC<{ className?: string }> }> = {
    critical: { bg: 'bg-rose-950/70 border-rose-800 text-rose-300', text: 'Crítico', icon: AlertTriangle },
    warning: { bg: 'bg-amber-950/70 border-amber-800 text-amber-300', text: 'Atenção', icon: AlertCircle },
    info: { bg: 'bg-sky-950/70 border-sky-800 text-sky-300', text: 'Informativo', icon: Info },
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <Bell className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Central de Alertas & Prioridades</h1>
            {alerts.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {alerts.length} pendentes
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Parcelas vencidas, estoque baixo, contas a pagar e tarefas atrasadas com ações rápidas em 1 clique.
          </p>
        </div>

        {/* Severity Count Pills */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-bold">
            {criticalCount} Críticos
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-800/80 text-amber-300 text-xs font-bold">
            {warningCount} Atenção
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-sky-950/60 border border-sky-800/80 text-sky-300 text-xs font-bold">
            {infoCount} Info
          </div>
        </div>
      </div>

      {/* PWA Background Push Notifications Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-950/50 via-slate-900 to-indigo-950/40 border border-purple-800/50 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-xl">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Notificações Push com App Fechado</h3>
              {pushState.isSubscribed ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Ativo via Service Worker
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-800">
                  Desativado no Aparelho
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              O Service Worker do PWA escuta eventos push e acorda o dispositivo para exibir alertas críticos de parcelas atrasadas e ruptura de estoque mesmo que o navegador esteja fechado.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!pushState.isSubscribed ? (
            <button
              onClick={handleEnablePush}
              disabled={isSubscribing}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isSubscribing ? 'Ativando...' : 'Ativar Push no Aparelho'}</span>
            </button>
          ) : (
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Inscrição VAPID Conectada
            </span>
          )}

          <button
            onClick={handleTestDelayedPush}
            disabled={countdownSeconds !== null}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer shadow-md"
            title="Agenda um alerta push com atraso para você fechar o app e testar"
          >
            {countdownSeconds !== null ? (
              <>
                <Timer className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span className="text-amber-400">Feche o app! ({countdownSeconds}s)</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 text-purple-400" />
                <span>Testar Push com App Fechado (5s)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Real-time User-Defined Stock Monitoring Section */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/40 border border-emerald-500/30 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Monitoramento de Estoque Mínimo dos Produtos</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                lowStockProducts.length > 0 
                  ? 'bg-amber-950 text-amber-400 border border-amber-800' 
                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {lowStockProducts.length > 0 ? `${lowStockProducts.length} itens no limite` : 'Estoque 100% OK'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Monitore o estoque em tempo real. Quando o saldo de qualquer produto atingir ou ficar abaixo da quantidade mínima definida pelo usuário, um alerta é gerado e notificado automaticamente.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
            <span className="text-[11px] text-slate-400 font-semibold">Qtd Mínima:</span>
            <input
              type="number"
              min="1"
              value={userStockThreshold}
              onChange={(e) => setUserStockThreshold(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-14 bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-xs text-white font-bold text-center focus:outline-none focus:border-emerald-500"
            />
            <span className="text-[11px] text-slate-400">un</span>
          </div>

          <button
            onClick={handleScanAndNotifyStock}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/40 transition active:scale-95 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Verificar e Notificar Agora</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Filtrar:</span>
          {(['ALL', 'critical', 'warning', 'info'] as const).map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                severityFilter === sev
                  ? 'bg-slate-800 text-white font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {sev === 'ALL' ? 'Todos os Níveis' : sev === 'critical' ? '🔴 Críticos' : sev === 'warning' ? '🟡 Atenção' : '🔵 Informativos'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {[
            { key: 'ALL', label: 'Todas Categorias' },
            { key: 'overdue_installment', label: 'Parcelas Vencidas' },
            { key: 'low_stock', label: 'Estoque Baixo' },
            { key: 'bill_to_pay', label: 'Contas a Pagar' },
            { key: 'customer_no_contact', label: 'Sem Retorno' },
          ].map(cat => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key as any)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                categoryFilter === cat.key
                  ? 'bg-rose-600 text-white font-bold'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Grid List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-xs space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <h3 className="text-sm font-bold text-white">Nenhum alerta pendente nesta seleção</h3>
            <p className="text-slate-500">Tudo em dia com parcelas, estoque e tarefas operacionais.</p>
          </div>
        ) : (
          filteredAlerts.map(alertItem => {
            const sevInfo = severityBadges[alertItem.severity];
            const Icon = sevInfo.icon;

            return (
              <div
                key={alertItem.id}
                className={`p-4 rounded-2xl border transition shadow-lg flex flex-wrap items-center justify-between gap-4 ${
                  alertItem.severity === 'critical' 
                    ? 'bg-rose-950/20 border-rose-800/40 hover:border-rose-600/60' 
                    : alertItem.severity === 'warning' 
                    ? 'bg-amber-950/20 border-amber-800/40 hover:border-amber-600/60' 
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-[260px]">
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${sevInfo.bg}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${sevInfo.bg}`}>
                        {sevInfo.text}
                      </span>
                      <h3 className="text-sm font-bold text-white">{alertItem.title}</h3>
                    </div>

                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {alertItem.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-2">
                      {alertItem.dueDate && (
                        <span>Vencimento: <strong className="text-slate-200">{alertItem.dueDate}</strong></span>
                      )}
                      {alertItem.amount && (
                        <span>Valor: <strong className="text-emerald-400 font-mono">R$ {alertItem.amount.toFixed(2)}</strong></span>
                      )}
                      <span>Registrado: {new Date(alertItem.createdAt).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions & Push Trigger */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSendSingleAlertPush(alertItem)}
                    className="p-2 text-slate-400 hover:text-purple-300 hover:bg-slate-800 rounded-xl transition border border-transparent hover:border-slate-700 cursor-pointer"
                    title="Disparar este alerta como Notificação Push no dispositivo"
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => dismissAlert(alertItem.id)}
                    className="p-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-xl transition cursor-pointer"
                    title="Dispensar alerta"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  
                  <button
                    onClick={() => handleAction(alertItem)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition shadow-md cursor-pointer ${
                      alertItem.actionType === 'whatsapp' 
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                        : alertItem.actionType === 'view_product' 
                        ? 'bg-sky-600 hover:bg-sky-500 text-white' 
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                    }`}
                  >
                    {alertItem.actionType === 'whatsapp' && <MessageCircle className="w-3.5 h-3.5" />}
                    <span>{alertItem.actionLabel}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
