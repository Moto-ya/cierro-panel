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
// abre la ventana del jefe al que le llegó el aviso, no la primera que esté abierta
const dueno = async () => { try { return await (await (await caches.open('cierro-panel-avisos')).match('dueno'))?.json() || null; } catch { return null; } };
const quien = (c) => new Promise((si) => { const m = new MessageChannel(), t = setTimeout(() => si(null), 700); m.port1.onmessage = (e) => { clearTimeout(t); si(e.data); }; c.postMessage({ quien: 1 }, [m.port2]); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const p = e.notification.data?.p || '';
  e.waitUntil((async () => {
    const d = await dueno(), cs = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((x) => x.url.startsWith(self.registration.scope));
    const ids = await Promise.all(cs.map(quien)), c = d ? cs[ids.indexOf(d.id)] : cs.find((_, i) => ids[i]);
    if (c) { if (p) c.postMessage({ pedido: p }); try { return await c.focus(); } catch { /* se abre una nueva */ } }
    const q = new URLSearchParams(); if (p) q.set('pedido', p); if (d) q.set('para', d.id);
    return self.clients.openWindow(self.registration.scope + (String(q) ? '?' + q : ''));
  })());
});
