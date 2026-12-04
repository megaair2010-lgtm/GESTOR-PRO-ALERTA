// Service Worker para Notificações Push em Segundo Plano - Gestor Pro
// Permite receber alertas críticos mesmo com o aplicativo fechado no celular ou desktop.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Evento PUSH disparado pelo servidor Web Push (VAPID)
self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = {
        title: 'Alerta Crítico Gestor Pro',
        body: event.data.text(),
      };
    }
  } else {
    data = {
      title: 'Alerta Crítico - Gestor Pro',
      body: 'Uma parcela vencida ou estoque crítico exige sua atenção imediata.',
    };
  }

  const title = data.title || 'Alerta Gestor Pro';
  const options = {
    body: data.body || 'Atenção necessária em suas operações.',
    icon: data.icon || '/pwa-192x192.png',
    badge: data.badge || '/icon.svg',
    image: data.image,
    vibrate: [200, 100, 200, 100, 200], // vibração de alerta empresarial
    tag: data.tag || `gestor-alert-${Date.now()}`,
    renotify: true,
    requireInteraction: true, // Mantém a notificação visível até interação do usuário
    data: {
      url: data.url || '/?module=alertas',
      alertId: data.alertId,
      category: data.category,
      timestamp: Date.now(),
    },
    actions: [
      {
        action: 'ver_alerta',
        title: 'Ver Alerta',
      },
      {
        action: 'fechar',
        title: 'Dispensar',
      },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Evento de Clique na Notificação Push
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'fechar') {
    return;
  }

  const targetUrl = event.notification.data?.url || '/?module=alertas';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Se já houver uma aba aberta do Gestor Pro, focar nela
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      // Se o app estiver fechado, abrir uma nova janela
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// Evento de Mensagens do Cliente (fallback local para testes e simulações)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_SCHEDULED_NOTIFICATION') {
    const { title, body, delayMs, alertId, category } = event.data;
    
    setTimeout(() => {
      self.registration.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/icon.svg',
        vibrate: [300, 150, 300],
        tag: `scheduled-${alertId || Date.now()}`,
        renotify: true,
        requireInteraction: true,
        data: {
          url: '/?module=alertas',
          alertId,
          category,
        },
        actions: [
          { action: 'ver_alerta', title: 'Abrir Gestor Pro' },
        ],
      });
    }, delayMs || 0);
  }
});
