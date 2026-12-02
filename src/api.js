// Couche réseau : tout ce qui parle au serveur Dhru Fusion est ICI.
// Si le serveur répond autrement, on n'ajuste que ce fichier.
const ACTIONS = {
  account: 'accountinfo',
  list: { imei: 'imeiservicelist', server: 'serverservicelist', file: 'fileservicelist', remote: 'remoteservicelist' },
  order: { imei: 'placeimeiorder', server: 'placeserverorder', file: 'placefileorder', remote: 'placeremoteorder' },
  history: 'orderhistory',
};
const ENDPOINTS = ['/api/pos.php', '/api/index.php'];

export async function call(server, action, params = {}) {
  const base = server.url.replace(/\/+$/, '');
  let lastErr = 'Réponse invalide du serveur';
  for (const ep of ENDPOINTS) {
    const body = new URLSearchParams({ username: server.username, apiaccesskey: server.password, password: server.password, action, requestformat: 'JSON' });
    Object.entries(params).forEach(([k, v]) => body.append(`parameters[${k}]`, String(v)));
    try {
      const r = await fetch(base + ep, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
      const j = JSON.parse(await r.text());
      if (j.ERROR) throw new Error(j.ERROR[0]?.MESSAGE || 'Erreur serveur');
      return j.SUCCESS ? j.SUCCESS[0] : j;
    } catch (e) { lastErr = e.message; if (!/JSON|Network|Unexpected/i.test(e.message)) throw e; }
  }
  throw new Error(lastErr);
}

export const getAccount = async (s) => { const r = await call(s, ACTIONS.account); return r.AccoutInfo || r.AccountInfo || r; };

export async function getServices(s, kind) {
  const r = await call(s, ACTIONS.list[kind]);
  const out = [];
  Object.values(r.LIST || {}).forEach((g) => Object.values(g.SERVICES || {}).forEach((v) =>
    out.push({ id: v.SERVICEID, name: v.SERVICENAME, credit: v.CREDIT, time: v.TIME, info: v.INFO, group: g.GROUPNAME, kind })));
  return out;
}

export const placeOrder = (s, svc, f) => call(s, ACTIONS.order[svc.kind], { ID: svc.id, serviceid: svc.id, IMEI: f.imei || '', imei: f.imei || '', qnt: f.qnt || 1, reference: f.ref || '' });

export async function getHistory(s) {
  const r = await call(s, ACTIONS.history);
  const raw = r.LIST || r.ORDERS || r;
  return (Array.isArray(raw) ? raw : Object.values(raw)).filter((o) => o && typeof o === 'object')
    .map((o) => ({ id: o.ID || o.id, service: o.SERVICE || o.SERVICENAME || '', imei: o.IMEI || '', status: o.STATUS || '', date: o.DATE || o.DATETIME || '', code: o.CODE || o.RESULT || '' }));
}
