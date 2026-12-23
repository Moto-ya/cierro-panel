// Cierro Panel: recibe los avisos. No guarda páginas ni datos en el dispositivo.
const URL0 = 'https://lnbovtrlfuxfgxzmyvkd.supabase.co', LLAVE = 'sb_publishable_G24ZrtuQXSyS_1yhVSNGUA_rReXk-HA'; // datos públicos de conexión
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* aviso sin contenido */ }
  e.waitUntil(self.registration.showNotification(d.t || 'Pedido por autorizar', { body: d.b || 'Entra al panel para verlo.', icon: 'icono-192.png', tag: (d.t || '') + (d.p || ''), renotify: true, data: { p: d.p || '' }, lang: 'es' })
    // solo después de mostrarla se confirma que llegó: así el asesor ve "avisado"
    .then(() => d.f && fetch(URL0 + '/rest/v1/rpc/aviso_recibido', { method: 'POST', headers: { apikey: LLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ficha: d.f }) }).catch(() => {})));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const p = e.notification.data?.p || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    if (c) { if (p) c.postMessage({ pedido: p }); try { return await c.focus(); } catch { /* se abre una nueva */ } }
    return self.clients.openWindow(self.registration.scope + (p ? '?pedido=' + encodeURIComponent(p) : ''));
  }));
});
