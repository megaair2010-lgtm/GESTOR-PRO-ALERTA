// Web Push & Service Worker Notification Manager - Gestor Pro

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function registerPushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw-push.js', {
      scope: '/',
    });
    await navigator.serviceWorker.ready;
    return registration;
  } catch (err) {
    console.warn('Failed to register sw-push.js:', err);
    return null;
  }
}

export async function getPushSubscriptionState(): Promise<{
  isSupported: boolean;
  permission: NotificationPermission;
  isSubscribed: boolean;
}> {
  if (typeof window === 'undefined') {
    return { isSupported: false, permission: 'default', isSubscribed: false };
  }

  const isSupported = 
    'serviceWorker' in navigator && 
    'PushManager' in window && 
    'Notification' in window;

  if (!isSupported) {
    return { isSupported: false, permission: 'default', isSubscribed: false };
  }

  const permission = Notification.permission;
  let isSubscribed = false;

  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    isSubscribed = !!sub;
  } catch {
    isSubscribed = false;
  }

  return { isSupported, permission, isSubscribed };
}

export async function subscribeToPushNotifications(): Promise<{
  success: boolean;
  error?: string;
  subscription?: PushSubscription;
}> {
  try {
    const isSupported = 
      'serviceWorker' in navigator && 
      'PushManager' in window && 
      'Notification' in window;

    if (!isSupported) {
      return { success: false, error: 'Notificações Push não são suportadas neste navegador.' };
    }

    // 1. Request Permission
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { 
        success: false, 
        error: permission === 'denied' 
          ? 'Permissão de notificações bloqueada pelo usuário nas configurações do navegador.' 
          : 'Permissão de notificações não concedida.' 
      };
    }

    // 2. Ensure Service Worker is registered
    let reg = await registerPushServiceWorker();
    if (!reg) {
      reg = await navigator.serviceWorker.ready;
    }

    // 3. Fetch VAPID public key from backend
    const keyRes = await fetch('/api/push/public-key');
    if (!keyRes.ok) {
      throw new Error('Falha ao obter chave pública VAPID do servidor');
    }
    const { publicKey } = await keyRes.json();
    const applicationServerKey = urlBase64ToUint8Array(publicKey);

    // 4. Subscribe with Push Manager
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey as any,
      });
    }

    // 5. Send subscription to server
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub }),
    });

    return { success: true, subscription: sub };
  } catch (err: any) {
    console.error('Error in subscribeToPushNotifications:', err);
    return { success: false, error: err?.message || 'Erro ao registrar assinatura Push' };
  }
}

export async function triggerPushAlert(alert: {
  title: string;
  body: string;
  alertId?: string;
  category?: string;
  delaySeconds?: number;
}): Promise<{ success: boolean; message: string }> {
  const { title, body, alertId, category, delaySeconds = 0 } = alert;

  try {
    // If delay requested (for testing with app closed):
    if (delaySeconds > 0) {
      // Send message to Service Worker so it triggers background notification after delay
      const reg = await navigator.serviceWorker.ready;
      if (reg.active) {
        reg.active.postMessage({
          type: 'SHOW_SCHEDULED_NOTIFICATION',
          title,
          body: `${body} (Recebido em segundo plano)`,
          delayMs: delaySeconds * 1000,
          alertId,
          category,
        });
      }
      return {
        success: true,
        message: `Notificação agendada para ${delaySeconds}s. Feche ou minimize o app para testar o recebimento!`,
      };
    }

    // Immediate server-sent Web Push
    const res = await fetch('/api/push/send-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        body,
        alertId,
        category,
        url: '/?module=alertas',
        priority: 'high',
      }),
    });

    const data = await res.json();

    // Fallback: Also show via Service Worker if no external push subscriptions delivered
    if (data.sentCount === 0 && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/icon.svg',
        tag: `push-local-${Date.now()}`,
        requireInteraction: true,
        data: { url: '/?module=alertas', alertId, category },
      } as any);
    }

    return {
      success: true,
      message: data.message || 'Notificação Push despachada.',
    };
  } catch (err: any) {
    console.warn('triggerPushAlert error:', err);
    return { success: false, message: 'Falha no envio da notificação push: ' + err.message };
  }
}
