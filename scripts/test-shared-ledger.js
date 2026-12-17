// #369 (réplica #251) Registro compartido entre apps. Corre el código REAL de server.js (bloque, hgcashAutoCarga y la
// ruta de carga manual) y el servicio REAL, con DOS apps simuladas sobre una misma base común de mentira.
// Uso: node scripts/test-shared-ledger.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
let ok = 0, fail = 0;
const t = (n, c, extra) => { if (c) { ok++; console.log('✓ ' + n); } else { fail++; console.log('✗ ' + n + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); } };
const cut = (a, b, inc) => { const i = srv.indexOf(a), j = srv.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encontré ' + a); return srv.slice(i, j) + (inc ? b : ''); };
const fnSrc = (head) => cut(head, '\n}\n', true);

// ── mini Mongo ──
const V = (x) => (x instanceof Date ? x.getTime() : x);
const get = (d, k) => k.split('.').reduce((o, p) => (o == null ? undefined : o[p]), d);
const hit = (d, q) => Object.keys(q || {}).every((k) => {
  if (k === '$or') return q.$or.some((s) => hit(d, s));
  const c = q[k], v = get(d, k);
  if (c === null) return v == null;
  if (typeof c !== 'object' || c instanceof Date) return V(v) === V(c);
  return Object.keys(c).every((o) => { const x = c[o];
    if (o === '$in') return x.some((y) => (y === null ? v == null : V(y) === V(v)) || (Array.isArray(v) && v.includes(y)));
    if (o === '$nin') return !x.some((y) => (y === null ? v == null : V(y) === V(v)));
    if (o === '$ne') return x === null ? v != null : V(v) !== V(x);
    if (o === '$exists') return (v !== undefined) === x;
    if (v == null) return false;
    if (o === '$gte') return V(v) >= V(x); if (o === '$gt') return V(v) > V(x); if (o === '$lte') return V(v) <= V(x); if (o === '$lt') return V(v) < V(x);
    throw new Error('operador ' + o); });
});
const setp = (d, k, v) => { const p = k.split('.'); let o = d; while (p.length > 1) { const a = p.shift(); o = o[a] = o[a] || {}; } o[p[0]] = v; };
const apply = (d, u, ins) => { for (const k in (u.$set || {})) setp(d, k, u.$set[k]); for (const k in (u.$unset || {})) delete d[k]; for (const k in (u.$inc || {})) d[k] = (d[k] || 0) + u.$inc[k]; if (ins) for (const k in (u.$setOnInsert || {})) setp(d, k, u.$setOnInsert[k]); };
const dupErr = () => Object.assign(new Error('E11000'), { code: 11000 });
const cursor = (get0) => { const s = { sort(o) { s.o = o; return s; }, limit(n) { s.n = n; return s; }, select() { return s; }, lean() { return s; }, toArray: () => Promise.resolve(s.run()),
  run() { let r = get0(); if (Array.isArray(r)) { if (s.o) { const [k, dir] = Object.entries(s.o)[0]; r = r.slice().sort((a, b) => dir * ((V(a[k]) || 0) - (V(b[k]) || 0))); } if (s.n) r = r.slice(0, s.n); return r.map((x) => ({ ...x })); } return r ? { ...r } : null; },
  then(a, b) { return Promise.resolve().then(() => s.run()).then(a, b); } }; return s; };
function coll(uniq, rows) {
  rows = rows || [];
  const upd = (q, u, o) => { const d = rows.find((r) => hit(r, q)); if (d) { apply(d, u); return { d, modifiedCount: 1, matchedCount: 1 }; }
    if (o && o.upsert) { if (q[uniq] != null && rows.some((r) => r[uniq] === q[uniq])) throw dupErr(); const n = {}; for (const k in q) if (typeof q[k] !== 'object') n[k] = q[k]; apply(n, u, true); rows.push(n); return { d: n, modifiedCount: 0, matchedCount: 0 }; } return { d: null, modifiedCount: 0, matchedCount: 0 }; };
  const c = { rows, find: (q) => cursor(() => rows.filter((r) => hit(r, q))), findOne: (q) => cursor(() => rows.find((r) => hit(r, q)) || null),
    insertOne: async (d) => { if (uniq && d[uniq] != null && rows.some((r) => r[uniq] === d[uniq])) throw dupErr(); rows.push({ ...d }); return {}; }, create: async (d) => { await c.insertOne(d); return d; },
    updateOne: async (q, u, o) => upd(q, u, o), findOneAndUpdate: (q, u, o) => { const b = rows.find((r) => hit(r, q)), prev = b && { ...b }; const r = upd(q, u, o); const out = o && o.new === false ? prev : (r.d && { ...r.d }); const p = Promise.resolve(out || null); p.lean = () => p; return p; },
    deleteOne: async (q) => { const i = rows.findIndex((r) => hit(r, q)); if (i >= 0) rows.splice(i, 1); return { deletedCount: i >= 0 ? 1 : 0 }; },
    deleteMany: async (q) => { let n = 0; for (let i = rows.length - 1; i >= 0; i--) if (hit(rows[i], q)) { rows.splice(i, 1); n++; } return { deletedCount: n }; },
    countDocuments: async (q) => rows.filter((r) => hit(r, q)).length, bulkWrite: async (ops) => { for (const o of ops) upd(o.updateOne.filter, o.updateOne.update, { upsert: o.updateOne.upsert }); }, createIndex: async () => {} };
  return c;
}
let shared, sharedDown = false;
const freshShared = () => { const cs = {}; shared = { cs, collection: (n) => { if (sharedDown) throw new Error('mongodb+srv://u:CLAVE@x/y caída'); return cs[n] || (cs[n] = coll('_id')); } }; };

// ── una app: server.js de verdad con todo lo demás de mentira ──
const line = (a) => cut(a, '\n', true);
const CODE = [
  line('function _digits(s) {'), fnSrc('function _normName(s) {'), fnSrc('function _nameMatch(a, b) {'), fnSrc('function _bankFromKey(fromName) {'), fnSrc('function _amountsEqual(a, b) {'),
  cut('// ===== #251 REGISTRO COMPARTIDO =====', '// ===== fin #251'),
  fnSrc('async function hgcashHandleChargeFailure('), fnSrc('async function hgcashAutoCarga({'), 'const HGCASH_MAX_CHARGE_ATTEMPTS = 3;',
  fnSrc('async function _hgManualCandidate('), fnSrc('async function hgcashConsumeOnManualDeposit('),
].join('\n');
const DEP = cut("app.post('/api/admin/deposit'", "\n});\n", true);
const mk = (id, o) => Object.assign({ movementId: id, provider: 'hgcash', direction: 'Inbound', matchStatus: 'pending', status: 'done', amount: 5000, fromName: 'JUAN PEREZ', fromKey: 'JUAN PEREZ', coelsaCode: 'XJ8G7V957G41YMXDNEMPYR', createdAt: new Date(Date.now() - 2 * 60000) }, o);
const RECH = { success: false, error: 'no', httpStatus: 422, code: 'http_422' }, DUDA = { success: false, error: 'La plataforma está demorada.', httpStatus: null, code: 'ECONNABORTED' };
function mkApp(name, over) {
  delete require.cache[require.resolve('../src/services/sharedLedger')];
  const ledger = require('../src/services/sharedLedger'); ledger._reset(async () => { if (sharedDown) throw new Error('mongodb+srv://u:CLAVE@x/y caída'); return shared; });
  const W = { name, cfg: { features: { sharedLedger: true } }, notes: [], paid: [], calls: 0, reverts: 0, opened: 0, routes: {}, ledger, plat: async () => ({ success: true, data: {} }),
    mov: coll('movementId'), comp: coll('id'), tx: coll('id'), charge: coll('chargeKey'), user: coll('id', [{ id: 'u1', username: 'juan1', role: 'user', isActive: true }, { id: 'u2', username: 'otro2', role: 'user', isActive: true }]) };
  Object.assign(W, over);
  const no = async () => ({ claimed: false, pct: 0, bonus: 0 });
  const rd = (k, d) => { const x = Object.keys(W.cfg).find((z) => z.toLowerCase() === String(k).toLowerCase()); return x ? W.cfg[x] : d; };
  const env = { process: { env: { BANK_SHARED_APP: name } }, console: { log() {}, error() {}, warn() {} }, Boolean, Date, Math, Number, String, Object, Array, Set, Map, Promise, JSON, Error, isNaN, parseInt, parseFloat, RegExp, URL, undefined, telegramAlert: undefined, _dupBank: undefined,
    sharedLedger: ledger, BankMovement: W.mov, Comprobante: W.comp, Transaction: W.tx, HgcashCharge: W.charge, User: W.user, Command: coll('name'), Message: coll('id'),
    featureFlags: { KEY: 'features', isOn: async (k) => !!(W.cfg.features || {})[k] }, onFeaturesChanged: (f) => { W.onFlags = f; },
    Config: { findOne: ({ key }) => { if (W.cfgDown) throw new Error('base'); if (key !== key.toLowerCase()) throw new Error('clave con mayúsculas'); const v = rd(key); return cursor(() => (v === undefined ? null : { value: v })); } },
    getConfig: async (k, d) => rd(k, d), setConfig: async (k, v) => { W.cfg[k.toLowerCase()] = v; return true; },
    _emitAdminOnlyChatNote: async (id, u, c) => { W.notes.push(c); }, logger: { info() {}, warn(m) { W.warn = (W.warn || []).concat(m); }, error(m) { W.warn = (W.warn || []).concat(m); } },
    _emitHgcashUpdate() {}, _bankLabel: () => 'hgcash', getHgcashConfig: async () => ({ enabled: true, mode: 'auto' }), getFinproConfig: async () => ({ enabled: false }), getBankShown: async () => 'manual', _reopenChatForManualCharge: async () => { W.opened++; },
    _findHolderConflict: async () => { if (W.boom) throw Object.assign(new Error('base')); return null; }, claimWelcomeRoulettePercent: async () => { if (W.boom) throw new Error('base'); return (W.roul ? { claimed: true, pct: 10, label: 'x' } : no()); }, revertWelcomeRoulettePercent: async () => { W.reverts++; }, computeAutoBonus: async () => 500,
    claimDailyRoulettePercent: no, claimFirstChargeBonus: no, claimStoryBonusPercent: no, claimAutoPromoPercent: no, _peekAutoPromoAmount: async () => 0, _generalBonusFor: async () => ({ amount: 0 }), _bonusMultiplierFor: async () => 0, getFirstChargeBonusConfig: async () => ({}),
    girox: { depositToUser: async (u, a, d, ref) => { W.calls++; const r = await W.plat(u, a, ref); if (r && r.success) W.paid.push([u, a, ref]); return r; }, getUserBalanceWithRetry: async () => ({ success: false }), claimPendingBonus: async () => ({ success: true }) },
    uuidv4: () => 'tx' + Math.random(), setInterval() {}, io: { to: () => ({ emit() {} }) }, metaCapi: { track() {}, valueCategory: () => null }, fbAdsWebhook: { notify() {} }, resolveSysContent: () => null, sendPushIfOffline: async () => {},
    _isGeneralAdminReq: (r) => r.user.role === 'admin', adminMiddleware: 0, authMiddleware: 0, depositorMiddleware: 0,
    app: { get: (p, ...h) => { W.routes['GET ' + p] = h[h.length - 1]; }, post: (p, ...h) => { W.routes['POST ' + p] = h[h.length - 1]; } } };
  const scope = new Proxy(env, { has: (o, k) => k !== 'arguments' && typeof k === 'string' && !(k === 'telegramAlert'), get: (o, k) => (k === Symbol.unscopables ? undefined : (k in o ? o[k] : (o[k] = function () { return Promise.resolve(null); }))) });
  W.F = new Function('S', 'with (S) { ' + CODE + '\n' + DEP + '\nreturn { _sharedClaim, _sharedSyncTick, _sharedReceiptCheck, _sharedMode, _sharedApp, _sharedPeople, _sharedCleanReject, hgcashAutoCarga, _hgManualCandidate }; }')(scope); W.env = env;
  W.call = async (route, body, role) => { const out = { code: 200 }; const res = { headersSent: false, status(c) { out.code = c; return res; }, json(j) { out.j = j; res.headersSent = true; return res; } }; await W.routes[route]({ body: body || {}, query: {}, params: {}, user: { role: role || 'admin', username: 'cajero', userId: 'a' } }, res); await tick(); return out; };
  W.load = async (m, c) => { const x = Object.assign({}, comp, c); if (!W.mov.rows.some((z) => z.movementId === m.movementId)) W.mov.rows.push({ ...m }); if (!W.comp.rows.some((z) => z.id === x.id)) W.comp.rows.push({ ...x }); await W.F.hgcashAutoCarga({ movement: { ...W.m(m.movementId) }, comprobante: x, mode: 'auto' }); await tick(); return W.m(m.movementId).matchStatus; };
  W.m = (id) => W.mov.rows.find((x) => x.movementId === id);
  return W;
}
const comp = { id: 'c1', userId: 'u1', username: 'juan1', amount: 5000, originHolder: 'Juan Perez', isComprobante: true, createdAt: new Date(), bankMatchStatus: 'none' };
const pair = (mode) => { sharedDown = false; freshShared(); const a = mkApp('a.com'), b = mkApp('b.com'); if (mode) { a.cfg.sharedledger = { mode }; b.cfg.sharedledger = { mode }; } return [a, b]; };
const tick = () => new Promise((r) => setTimeout(r, 15));
const D = 'POST /api/admin/deposit', held = () => ((shared.cs.transfers || {}).rows || []);

(async () => {
  process.env.BANK_SHARED_URI = 'mongodb+srv://u:CLAVE@x/y';
  let a, b, r;
  // ── servicio y compatibilidad con las demás apps ──
  [a, b] = pair('block'); const L = a.ledger;
  r = await Promise.all(Array.from({ length: 20 }, (_, i) => (i % 2 ? a : b).ledger.claim(i % 2 ? 'a.com' : 'b.com', ['c:K'], {})));
  t('20 reclamos a la vez ⇒ una sola app', r.filter((x) => x.ok).length === 10 && r.filter((x) => x.taken).length === 10);
  await L.claim('a.com', ['c:Z'], {}); r = await b.ledger.claim('b.com', ['m:nuevo', 'c:Z'], {});
  t('si una clave es de otra app no queda ninguna tomada', r.taken && r.taken.app === 'a.com' && !held().some((x) => x._id === 'm:nuevo'));
  // Valores calculados con el código de AUTOREEMBOLSOSjygactivo (el origen): si cambian, las apps dejan de reconocerse entre sí.
  const G = { movementId: 'a1b2c3d4-0000-4000-8000-000000000001', coelsaCode: 'xj8g7v957g41ymxdnempyr', fromName: ' Pérez,  José-Ñandú ', fromCBU: '0000003100012345678901', fromCUIT: '20-30111222-3' };
  t('claves iguales a las del origen', JSON.stringify(L.transferKeys(G)) === '["c:XJ8G7V957G41YMXDNEMPYR","m:hgcash:a1b2c3d4-0000-4000-8000-000000000001"]' && L.transferKeys({ provider: 'finpro', movementId: 'fp:77' })[0] === 'm:finpro:fp:77');
  t('hash de titular, CBU y CUIT iguales a los del origen', JSON.stringify(a.F._sharedPeople(G)) === JSON.stringify(['8e99f6e80eddf9d1039ef6b92ac46ade56a7b783f5f2428719475c47b8d74dae', '9fd66ab97a51196fca2cc948f35e3345c393a9f627185c5db97106259ce88a8b', 'ab4f5ef89e11d880c26fbd597267d0ca0b81cf6e0a99256a9d110dd56e1d0ee0']), a.F._sharedPeople(G));
  t('titular corto, CBU recortado y documento sin CUIT no se anotan', a.F._sharedPeople({ fromName: 'ANA', fromCBU: '123', fromCUIT: '30111222' }).length === 0);
  t('el id guardado es el que manda el banco (hgcash) y fp:<notificación> (Finpro)', /movementId: String\(p\.id\)/.test(srv) && /movementId: 'fp:' \+ key,\n\s+provider: 'finpro'/.test(srv));
  a.env.process.env = { PUBLIC_BASE_URL: 'https://www.mi-app.com/x' }; t('nombre de la app: dominio de PUBLIC_BASE_URL', a.F._sharedApp() === 'mi-app.com');
  a.env.process.env = {}; t('…y sin esa variable no hay nombre (nunca uno fijo)', a.F._sharedApp() === null);
  const CR = a.F._sharedCleanReject; t('rechazo limpio = 4xx de negocio; timeout, red, 409, 429, 5xx y freno local = dudoso', CR(RECH) && CR({ success: false, code: 'not_configured' }) && ![DUDA, { httpStatus: 429 }, { httpStatus: 409 }, { httpStatus: 500 }, { httpStatus: 503 }, { code: 'rate_limited_local', httpStatus: null }, { success: true, httpStatus: 400 }].some(CR));

  // ── carga automática ──
  [a, b] = pair('block'); await Promise.all([a.load(mk('m1')), b.load(mk('m1'))]);
  t('FRENAR: la misma transferencia en dos apps a la vez ⇒ se paga UNA', a.paid.length + b.paid.length === 1, [a.paid, b.paid]);
  [a, b] = pair('block'); await a.load(mk('m1')); await a.F._sharedSyncTick(); b.roul = true; r = await b.load(mk('otro-id'));
  t('FRENAR: mismo COELSA con otro id ⇒ tampoco', r === 'duplicate' && b.paid.length === 0 && b.calls === 0 && b.m('otro-id').sharedTakenBy === 'a.com');
  t('FRENAR: nota con la app y el usuario, candado local suelto, chat a ABIERTOS y sin tocar bonos', /YA SE CARGÓ.*a\.com \(@juan1\)/.test(b.notes.join()) && b.charge.rows.length === 0 && b.opened === 1 && b.reverts === 0 && b.comp.rows[0].bankMatchStatus === 'duplicate');
  [a, b] = pair(); await a.load(mk('m1')); await a.F._sharedSyncTick(); r = await b.load(mk('m1'));
  t('MODO AVISO (de fábrica): carga igual y avisa', r === 'auto_charged' && b.paid.length === 1 && /MODO AVISO/.test(b.notes.join()));
  await b.F._sharedSyncTick(); await b.F._sharedSyncTick();
  t('…y la carga doble se alerta UNA vez', b.notes.filter((n) => /POSIBLE CARGA DOBLE/.test(n)).length === 1 && b.m('m1').sharedSync === 'conflict');
  [a, b] = pair('block'); a.cfg.features.sharedLedger = false; a.comp.rows.push({ ...comp }); await a.load(mk('m1')); await a.F._sharedSyncTick(); await a.F._sharedReceiptCheck({ imageHash: 'h' }); await a.call(D, { userId: 'u1', amount: 700 });
  t('apagado: carga igual y no toca la base común', a.paid.length === 2 && !Object.keys(shared.cs).length && a.m('m1').sharedSync === undefined);
  delete a.cfg.features; t('sin nada guardado = apagado', (await a.F._sharedMode()) === 'off');

  // ── sin base común ──
  [a] = pair('block'); sharedDown = true; r = await a.load(mk('m1'));
  t('FRENAR + base caída: la automática va a revisión, con nota', r === 'needs_review' && a.paid.length === 0 && /no se pudo consultar/.test(a.notes.join()) && a.charge.rows.length === 0);
  r = await a.call(D, { userId: 'u1', amount: 5000 });
  t('…y el cajero la carga a mano (con advertencia) consumiendo la transferencia', r.code === 200 && a.paid.length === 1 && a.m('m1').matchStatus === 'manual_charged' && /SIN poder consultar/.test(a.notes.join()), r);
  t('la dirección de la base (con la clave) nunca sale en un log', !/CLAVE/.test(JSON.stringify(a.warn) + JSON.stringify(a.ledger.status()) + JSON.stringify(a.notes)), a.warn);
  [a] = pair(); sharedDown = true; r = await a.load(mk('m1')); t('MODO AVISO + base caída: carga normal', r === 'auto_charged');

  // ── resultado de la plataforma ──
  [a, b] = pair('block'); a.plat = async () => RECH; r = await a.load(mk('m1')); t('rechazo limpio ⇒ se suelta y queda para reintentar como siempre', held().length === 0 && r === 'pending' && a.charge.rows.length === 0);
  r = await b.load(mk('m1')); t('…y la otra app puede cargarla', r === 'auto_charged');
  for (const [n, f] of [['sin respuesta clara', async () => DUDA], ['HTTP 500', async () => ({ success: false, error: 'x', httpStatus: 500, code: 'http_500' })], ['excepción', async () => { throw new Error('corte'); }]]) {
    [a, b] = pair('block'); a.plat = f; await a.load(mk('m1')); r = await b.load(mk('m1'));
    t(`${n} ⇒ queda tomada: la otra NO carga (revisión, no "duplicada")`, r === 'needs_review' && b.paid.length === 0 && /^tomada \(sin terminar\)/.test(b.m('m1').chargeError), [r, held()]);
    a.plat = async () => ({ success: true, data: {} }); r = await a.load(mk('m1')); t('…y esta app la reintenta como siempre, con la misma reference', r === 'auto_charged' && a.paid.length === 1 && a.paid[0][2] === 'vip-hg-XJ8G7V957G41YMXDNEMPYR');
  }
  [a, b] = pair('block'); a.boom = true; r = await a.load(mk('m1', { fromName: null })); t('excepción ANTES de llamar a la plataforma ⇒ se suelta', a.calls === 0 && held().length === 0 && r === 'pending', [a.calls, held(), r]);
  [a, b] = pair('block'); const cr = a.tx.create; a.tx.create = async () => { throw new Error('base'); }; await a.load(mk('m1')); a.tx.create = cr; delete a.m('m1').chargedAt; await a.F._sharedSyncTick();
  t('acreditada con falla del registro local (sin fecha de carga) ⇒ igual se anota como cargada', held().length === 2 && held().every((x) => x.state === 'charged') && a.m('m1').sharedSync === 'ok', held());

  // ── sincronización ──
  [a, b] = pair('block'); await a.load(mk('m1')); await a.F._sharedSyncTick(); b.mov.rows.push(mk('m1'), mk('m9', { coelsaCode: null, chargeAttempts: 1 }));
  await a.ledger.markCharged('a.com', ['m:hgcash:m9'], {}); await b.F._sharedSyncTick();
  t('lo pendiente que ya cargó otra app sale de la bandeja', b.m('m1').matchStatus === 'duplicate' && /ya cargada en a\.com/.test(b.m('m1').chargeError));
  t('una que acá ya se intentó cargar y falló NO se cierra sola', b.m('m9').matchStatus === 'pending' && b.m('m9').sharedTakenBy === 'a.com');
  t('la base común no guarda nombres en claro', !/JUAN PEREZ/i.test(JSON.stringify(held().concat(shared.cs.people.rows))));
  await a.F._sharedReceiptCheck({ imageHash: 'h1', userId: 'u1', username: 'juan1' }); await b.F._sharedReceiptCheck({ imageHash: 'h1', userId: 'u2', username: 'otro2' });
  t('el mismo comprobante en otra app ⇒ aviso', /MISMO comprobante.*a\.com/.test(b.notes.join()));
  [a, b] = pair('block'); for (let z = 0; z < 450; z++) a.mov.rows.push(mk('h' + z, { matchStatus: 'auto_charged', sharedSync: 'ok', fromName: 'PERSONA NUMERO ' + z, createdAt: new Date(Date.now() - 90 * 86400000 + z) })); await a.F._sharedSyncTick();
  t('el historial se lee entero, de a tandas', a.cfg.sharedledgerpeople.done === true && shared.cs.people.rows.length === 450);
  await a.onFlags({ changed: ['sharedLedger'], after: { sharedLedger: true } }); t('al volver a prenderla relee el historial', !a.cfg.sharedledgerpeople.done);

  // ── carga manual ──
  [a, b] = pair('block'); await a.load(mk('m1')); await a.F._sharedSyncTick(); b.comp.rows.push({ ...comp, coelsaCode: 'XJ8G7V957G41YMXDNEMPYR' }); b.roul = true;
  r = await b.call(D, { userId: 'u1', amount: 5000 }); t('manual sin transferencia: el COELSA del comprobante ya está en otra app ⇒ 409, se puede forzar', r.code === 409 && r.j.code === 'SHARED_TAKEN' && r.j.canForce === true && b.calls === 0, r);
  b.roul = false; r = await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true }); t('…forzada ⇒ carga', r.code === 200 && b.paid.length === 1, r);
  b.comp.rows.length = 0; b.comp.rows.push({ ...comp }); r = await b.call(D, { userId: 'u1', amount: 5000 }); t('sin COELSA: mismo titular y monto en 24 h ⇒ 409, se puede forzar', r.code === 409 && /mismo titular/.test(r.j.error) && b.paid.length === 1, r);
  [a, b] = pair('block'); await a.load(mk('m1')); await a.F._sharedSyncTick(); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); r = await b.call(D, { userId: 'u1', amount: 5000 });
  t('manual con la transferencia que ya cargó otra app ⇒ 409 y queda "duplicada"', r.code === 409 && b.paid.length === 0 && b.m('m1').matchStatus === 'duplicate' && b.m('m1').sharedTakenBy === 'a.com', r);
  [a, b] = pair('block'); await a.ledger.claim('a.com', a.ledger.transferKeys(mk('m1')), {}); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' }));
  r = await b.call(D, { userId: 'u1', amount: 5000 }); const r5 = await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true });
  t('forzada ⇒ carga pero NO consume la transferencia que tiene la otra app', r.code === 409 && r.j.canForce && b.paid.length === 1 && b.m('m1').matchStatus === 'pending', [r, r5, b.m('m1')]);
  t('…y queda a la vista para poder soltarla', /^tomada \(sin terminar\)/.test(b.m('m1').chargeError));
  t('…y la carga a mano sin transferencia queda anotada solo si hay titular', !((shared.cs.unlinked || {}).rows || []).length);
  held().forEach((x) => { x.at = new Date(Date.now() - 3600000); }); r = await b.call('POST /api/admin/shared-ledger/release', { movementId: 'm1' }); t('"Soltar" libera un reclamo viejo sin cargar', r.j.released === 2 && b.m('m1').chargeError === null && held().length === 0, r);
  [a, b] = pair('block'); a.comp.rows.push({ ...comp }); r = await a.call(D, { userId: 'u1', amount: 5000 }); t('carga a mano sin transferencia ⇒ queda anotada', r.code === 200 && shared.cs.unlinked.rows.length === 1);
  await b.load(mk('m1')); t('…y la otra app avisa si después carga esa plata (no frena)', b.paid.length === 1 && /carga A MANO sin transferencia/.test(b.notes.join()));
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); r = await a.call(D, { userId: 'u1', amount: 5000 }); const r6 = await b.load(mk('m1'));
  t('la manual también reclama: la otra app no la carga', a.m('m1').matchStatus === 'manual_charged' && b.paid.length === 0 && r6 === 'needs_review', [a.m('m1'), r6]);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1', createdAt: new Date(Date.now() - 600000) })); a.plat = async () => { a.mov.rows.push(mk('m2', { matchedUserId: 'u1', coelsaCode: 'AAAAAAAAAAAAAAAAAAAAA2', createdAt: new Date() })); return { success: true, data: {} }; }; await a.call(D, { userId: 'u1', amount: 5000 });
  t('se consume la transferencia RECLAMADA aunque llegue otra igual en el medio', a.m('m1').matchStatus === 'manual_charged' && a.m('m2').matchStatus === 'pending');
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); a.plat = async () => RECH; r = await a.call(D, { userId: 'u1', amount: 5000 }); t('manual rechazada ⇒ se suelta', r.code === 400 && held().length === 0 && a.m('m1').matchStatus === 'pending');
  a.plat = async () => DUDA; r = await a.call(D, { userId: 'u1', amount: 5000 }); t('manual sin respuesta clara ⇒ queda tomada', r.code === 400 && held().length === 2);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); a.plat = async () => { throw new Error('corte'); }; r = await a.call(D, { userId: 'u1', amount: 5000 }); t('manual con excepción en la plataforma ⇒ queda tomada', r.code === 500 && held().length === 2);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); a.boom = true; r = await a.call(D, { userId: 'u1', amount: 5000 }); t('manual que falla ANTES de la plataforma ⇒ se suelta', r.code === 500 && a.calls === 0 && held().length === 0, [r, a.calls, held()]);
  [a, b] = pair(); await a.load(mk('m1')); await a.F._sharedSyncTick(); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); r = await b.call(D, { userId: 'u1', amount: 5000 }); t('manual en MODO AVISO ⇒ carga y avisa', r.code === 200 && b.paid.length === 1 && /MODO AVISO/.test(b.notes.join()));

  // ── base lenta / modo ──
  [a, b] = pair('block'); shared.collection('transfers'); const col = shared.cs.transfers, ins = col.insertOne; col.insertOne = async (d) => { await new Promise((z) => setTimeout(z, 3300)); return ins(d); };
  r = await a.ledger.claim('a.com', ['c:L1', 'm:L1'], {}); col.insertOne = ins; await new Promise((z) => setTimeout(z, 600)); t('un reclamo que se inserta tarde no queda colgado', r.unavailable && col.rows.length === 0, col.rows);
  const t0 = Date.now(); r = await a.ledger.claim('a.com', ['c:L2'], {}); t('tras una espera agotada hay pausa: la carga siguiente no demora', r.unavailable && Date.now() - t0 < 200);
  [a, b] = pair('block'); await a.F._sharedMode(); a.cfgDown = true; await b.ledger.markCharged('b.com', ['m:hgcash:x2'], {}); r = await a.F._sharedClaim(mk('x2', { coelsaCode: null }), a.user.rows[0], 'x');
  t('si falla la lectura del modo, "frenar" no baja a "aviso" ni se apaga', r.go === false && r.mode === 'block');
  shared.collection('apps').rows.push({ _id: 'vieja.com', at: new Date(0) }, { _id: 'viva.com', at: new Date() }); t('solo se saca una app sin señal', (await b.ledger.removeApp('viva.com')).removed === 0 && (await b.ledger.removeApp('vieja.com')).removed === 1);

  // ── #369b (auditoría de 7b3b391; réplica #251d) ──
  const cz = 'XJ8G7V957G41YMXDNEMPYR', who = { matchedUserId: 'u1', matchedUsername: 'juan1' }, dep = (w, f) => w.call(D, Object.assign({ userId: 'u1', amount: 5000 }, f ? { sharedForce: true } : {}));
  const two = () => [mk('m1', { ...who, coelsaCode: 'A'.repeat(20) + '1', createdAt: new Date() }), mk('m2', { ...who, coelsaCode: 'A'.repeat(20) + '2', createdAt: new Date(Date.now() - 60000) })];
  [a, b] = pair('block'); await a.ledger.claim('a.com', a.ledger.transferKeys(two()[0]), {}); b.mov.rows.push(...two()); await dep(b, 1);
  t('C1 forzada con otra transferencia igual LIBRE ⇒ usa la segunda y la reclama', b.paid.length === 1 && b.m('m1').matchStatus === 'pending' && b.m('m2').matchStatus === 'manual_charged' && held().filter((x) => x.app === 'b.com').length === 2, [b.mov.rows, held()]);
  [a, b] = pair('block'); for (const m of two()) await a.ledger.markCharged('a.com', a.ledger.transferKeys(m), {}); b.mov.rows.push(...two()); r = await dep(b, 1);
  t('C1 forzada con las DOS en otra app ⇒ carga, no consume ninguna y deja nota de las dos', r.code === 200 && b.paid.length === 1 && ['m1', 'm2'].every((x) => b.m(x).matchStatus === 'duplicate') && b.notes.filter((n) => /YA SE CARGÓ/.test(n)).length === 2, b.mov.rows);
  [a, b] = pair('block'); a.comp.rows.push({ ...comp, coelsaCode: cz }); await dep(a); r = await b.load(mk('m1'));
  t('C2 a mano ANTES del aviso del banco ⇒ la otra app ya no la carga', a.paid.length === 1 && b.paid.length === 0 && r === 'duplicate', [a.notes, r]);
  [a, b] = pair('block'); a.comp.rows.push({ ...comp, coelsaCode: cz }); await dep(a, 1); t('C2 forzada ("es otra") ⇒ no anota la del comprobante', a.paid.length === 1 && held().length === 0);
  [a, b] = pair('block'); a.comp.rows.push({ ...comp, coelsaCode: cz }, { ...comp, id: 'c2', coelsaCode: cz }); await dep(a); t('C2 el MISMO comprobante dos veces cuenta como uno y se anota', a.paid.length === 1 && held().length === 1 && held()[0].state === 'charged', held());
  [a, b] = pair('block'); a.comp.rows.push({ ...comp, coelsaCode: cz }, { ...comp, id: 'c2', coelsaCode: 'B' + cz.slice(1) }); await dep(a); t('C2 con dos comprobantes iguales no adivina', a.paid.length === 1 && held().length === 0);
  [a, b] = pair('block'); a.comp.rows.push({ ...comp, amount: null, coelsaCode: cz }); await dep(a); t('C2 comprobante sin monto leído ⇒ no anota', a.paid.length === 1 && held().length === 0);
  [a, b] = pair(); await b.ledger.markCharged('b.com', ['c:' + cz], {}); a.comp.rows.push({ ...comp, coelsaCode: cz }); await dep(a); t('C2 si ya figura cargada en otra app ⇒ alerta de carga doble', a.paid.length === 1 && /POSIBLE CARGA DOBLE/.test(a.notes.join()), a.notes);
  const sh = () => mk('m1', { ...who, matchStatus: 'shadow_matched', createdAt: new Date() });
  [a, b] = pair('block'); a.mov.rows.push(sh()); await dep(a); r = await b.load(mk('m1')); t('C3 banco en sombra: la carga a mano reclama y consume', a.m('m1').matchStatus === 'manual_charged' && b.paid.length === 0, a.mov.rows);
  [a, b] = pair('block'); a.mov.rows.push({ ...sh(), createdAt: new Date(Date.now() - 25 * 3600000) }); await dep(a); t('C3 …solo de las últimas 24 h', a.paid.length === 1 && a.m('m1').matchStatus === 'shadow_matched');
  [a, b] = pair('block'); a.cfg.features.sharedLedger = false; a.mov.rows.push(sh()); await dep(a); t('C3 …con el registro apagado no la toca', a.paid.length === 1 && a.m('m1').matchStatus === 'shadow_matched' && !Object.keys(shared.cs).length);
  [a, b] = pair('block'); for (let z = 0; z < 250; z++) a.mov.rows.push(mk('v' + z, { coelsaCode: null, matchStatus: 'auto_charged', createdAt: new Date(Date.now() - 7200000), chargedAt: new Date(Date.now() - 7200000) })); a.mov.rows.push(mk('nueva', { coelsaCode: null, matchStatus: 'auto_charged', createdAt: new Date(), chargedAt: new Date() })); await a.F._sharedSyncTick();
  t('C4 con atraso se anota primero lo más nuevo', a.m('nueva').sharedSync === 'ok');
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', who)); let dels = 0; a.plat = async () => { a.m('m1').matchStatus = 'claiming'; const c = shared.cs.transfers, del = c.deleteMany; c.deleteMany = async (q) => { dels++; return del(q); }; return RECH; }; r = await dep(a); t('C5 la automática la está pagando ⇒ la manual rechazada NO suelta el reclamo (ni un instante)', r.code === 400 && held().length === 2 && dels === 0);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', who)); a.plat = async () => { a.m('m1').chargeAttempts = 1; return RECH; }; await dep(a); t('C5 …ni si la automática ya la intentó y volvió a pendiente', held().length === 2);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', who)); a.env.claimWelcomeRoulettePercent = async () => { a.m('m1').matchStatus = 'claiming'; throw new Error('base'); }; r = await dep(a); t('C5 …ni en el catch', r.code === 500 && a.calls === 0 && held().length === 2, [r, held()]);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', who)); a.plat = async () => { const c = shared.cs.transfers, del = c.deleteMany; c.deleteMany = async (q) => { c.deleteMany = del; a.m('m1').matchStatus = 'claiming'; return del(q); }; return RECH; }; await dep(a); t('C5 si la automática la toma justo al soltar ⇒ se vuelve a reclamar', held().length === 2 && held().every((x) => x.app === 'a.com'), held());
  [a, b] = pair('block'); await a.ledger.markCharged('a.com', ['c:' + cz, 'm:hgcash:m1'], {}); b.mov.rows.push(mk('m1', { ...who, chargeAttempts: 1, chargeError: 'timeout' })); await b.F._sharedSyncTick(); await b.F._sharedSyncTick();
  t('C6 ciclo: con un intento propio sin resolver no la cierra y avisa UNA vez', b.m('m1').matchStatus === 'pending' && b.m('m1').sharedTakenBy === 'a.com' && b.notes.filter((n) => /POSIBLE CARGA DOBLE/.test(n)).length === 1, [b.m('m1'), b.notes]);
  r = await dep(b); t('C6 a mano sin forzar ⇒ 409, sigue abierta, con la duda anotada', r.code === 409 && b.m('m1').matchStatus === 'pending' && /ya cargada en a\.com · SIN CONFIRMAR acá: timeout$/.test(b.m('m1').chargeError), b.m('m1'));
  r = await dep(b, 1); const r7 = await dep(b); t('C6 forzada ⇒ carga, la cierra conservando la duda y no repite el 409', r.code === 200 && b.m('m1').matchStatus === 'duplicate' && /SIN CONFIRMAR acá: timeout$/.test(b.m('m1').chargeError) && r7.code === 200, [b.m('m1'), r7]);
  [a, b] = pair('block'); await a.ledger.markCharged('a.com', ['c:' + cz, 'm:hgcash:m1'], {}); r = await b.load(mk('m1', { chargeAttempts: 1, chargeError: 'timeout' })); t('C6 automática con un intento anterior en duda ⇒ revisión con nota, no "duplicada"', r === 'needs_review' && b.paid.length === 0 && /POSIBLE CARGA DOBLE/.test(b.notes.join()) && /SIN CONFIRMAR/.test(b.m('m1').chargeError), [r, b.notes]);
  for (const [n, f] of [['sin respuesta', async () => DUDA], ['con excepción', async () => { throw new Error('corte'); }]]) {
    [a, b] = pair('block'); a.mov.rows.push(mk('m1', who)); a.plat = f; sharedDown = true; await dep(a); sharedDown = false; a.ledger._reset(async () => shared); await b.ledger.markCharged('b.com', ['c:' + cz, 'm:hgcash:m1'], {}); const txt = a.m('m1').chargeError; await a.F._sharedSyncTick();
    t(`C7 a mano ${n} y con la base caída ⇒ queda "SIN CONFIRMAR" y el ciclo no la cierra`, /^SIN CONFIRMAR: .*verificar en la plataforma/.test(txt) && a.m('m1').matchStatus === 'pending' && a.m('m1').sharedTakenBy === 'b.com', a.m('m1'));
  }
  [a, b] = pair('block'); a.cfg.features.sharedLedger = false; a.mov.rows.push(mk('m1', who)); a.plat = async () => DUDA; await dep(a); t('C7 apagado ⇒ no anota nada', a.m('m1').chargeError === undefined);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', who)); a.plat = async () => RECH; await dep(a); t('C7 rechazo limpio ⇒ no anota nada', a.m('m1').chargeError === undefined);
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { ...who, chargeError: 'tomada (sin terminar) en b.com (@x)' })); await dep(a); t('C8 una carga a mano correcta limpia "tomada (sin terminar)…"', a.m('m1').matchStatus === 'manual_charged' && a.m('m1').chargeError === null, a.m('m1'));
  const REL = 'POST /api/admin/shared-ledger/release';
  [a, b] = pair('block'); a.mov.rows.push(mk('m1', { chargeError: 'tomada (sin terminar) en b.com' })); r = await a.call(REL, { movementId: 'm1' }); t('C8 Soltar sin reclamo ⇒ limpia el texto y lo dice', r.j.free === true && r.j.released === 0 && a.m('m1').chargeError === null, r);
  [a, b] = pair('block'); await b.ledger.claim('b.com', ['c:' + cz], {}); a.mov.rows.push(mk('m1', { chargeError: 'tomada (sin terminar) en b.com' })); r = await a.call(REL, { movementId: 'm1' }); t('C8 Soltar uno reciente ⇒ no se suelta ni se limpia', r.j.free === false && held().length === 1 && /^tomada/.test(a.m('m1').chargeError), r);
  [a, b] = pair('block'); await a.ledger.claim('a.com', ['c:' + cz], {}); held()[0].at = new Date(0); a.mov.rows.push(mk('m1')); await a.call(REL, { movementId: 'm1' }); t('C8 Soltar nunca borra un reclamo PROPIO', held().length === 1);
  t('403 HTML de Cloudflare (sin código de la API) = dudoso; 4xx con código propio = rechazo', !CR({ success: false, httpStatus: 403, code: 'http_403' }) && !CR({ success: false, httpStatus: 400 }) && !CR({ success: false, httpStatus: 425, code: 'x' }) && CR({ success: false, httpStatus: 403, code: 'insufficient_credits' }) && CR({ success: false, httpStatus: 422 }));
  [a, b] = pair('block'); a.plat = async () => ({ success: false, error: 'x', httpStatus: 403, code: 'http_403' }); await a.load(mk('m1')); r = await b.load(mk('m1')); t('…y con ese 403 la otra app no la carga', b.paid.length === 0 && r === 'needs_review');

  // ── panel ──
  [a] = pair(); for (const x of ['POST /api/admin/shared-ledger', 'POST /api/admin/shared-ledger/release', 'POST /api/admin/shared-ledger/remove-app', 'GET /api/admin/shared-ledger']) { r = await a.call(x, { mode: 'block' }, 'depositor'); t('solo el admin general: ' + x, r.code === 403); }
  r = await a.call('POST /api/admin/shared-ledger', { mode: 'block' }); t('el modo se guarda y se lee', r.code === 200 && (await a.F._sharedMode()) === 'block');
  r = await a.call('GET /api/admin/shared-ledger'); t('la tarjeta muestra app, modo y conexión, sin la dirección', r.j.app === 'a.com' && r.j.mode === 'block' && r.j.connected === true && !/CLAVE/.test(JSON.stringify(r.j)), r);
  [a] = pair(); sharedDown = true; r = await a.call('POST /api/admin/shared-ledger', { mode: 'block' }); t('no deja pasar a FRENAR sin conexión', r.code === 400 && !/CLAVE/.test(r.j.error)); sharedDown = false;
  const ff = fs.readFileSync(path.join(root, 'src/services/featureFlags.js'), 'utf8'), adm = fs.readFileSync(path.join(root, 'public/adminprivado2026/admin.js'), 'utf8');
  t('llave apagada de fábrica y en 🏛️ Bancos', /sharedLedger: false/.test(ff) && /BANK_KEYS = Object\.freeze\(\['dniCbu', 'sharedLedger'\]\)/.test(ff) && /_BANK_FEATURE_KEYS = \['dniCbu', 'sharedLedger'\]/.test(adm));
  t('el panel confirma y fuerza en los DOS caminos de carga manual', (adm.match(/\/api\/admin\/deposit['`]/g) || []).length === 3 && (adm.match(/sharedForce: true/g) || []).length === 2 && (adm.match(/_sharedTakenConfirm\(/g) || []).length === 3);
  { // 👥 lista de quiénes repiten comprobante (solo lectura)
    const [x, y] = pair('block'), hoy = (u, i, c) => ({ imageHash: i, userId: u, username: u, amount: c }), rep = async (z) => { const q = await z.call('GET /api/admin/shared-ledger/repeats'); return q.j || q.body || q.json; };
    let l = await rep(x); t('lista de repetidos: vacía si no hay', l && l.total === 0, l);
    await x.F._sharedReceiptCheck(hoy('ana', 'r1', 1000)); await x.F._sharedReceiptCheck(hoy('leo', 'r3', 50)); await y.F._sharedReceiptCheck(hoy('anab', 'r1', 1000)); await x.F._sharedReceiptCheck(hoy('ana', 'r2', 500)); await y.F._sharedReceiptCheck(hoy('anab', 'r2', 500)); await y.F._sharedReceiptCheck(hoy('otro', 'r9', 9));
    await new Promise((r) => setTimeout(r, 20)); l = await rep(y); const g = l.people[0];
    t('lista de repetidos: una persona, 2 cuentas, 2 veces, $1.500; quien no repitió no aparece', l.total === 1 && g.accounts.length === 2 && g.times === 2 && g.amount === 1500 && g.cases.every((c) => c.first.username === 'ana' && c.then.username === 'anab'), l);
    const [m, n] = pair('block'), cz8 = 'JMQKYZ9QGRLPG61VNV50P3', cc = (u) => ({ ...hoy(u, 'q' + u, 1000), coelsaCode: cz8, coelsaId: cz8 }), w20 = () => new Promise((r) => setTimeout(r, 20));
    await m.ledger.receipt('c.com', ['c:' + cz8], { username: 'ana' }); await Promise.all([m.F._sharedReceiptCheck(cc('anam')), m.F._sharedReceiptCheck(cc('anam'))]); await n.F._sharedReceiptCheck(cc('anan')); await w20(); l = await rep(m);
    t('lista de repetidos: el mismo comprobante en 3 apps y leído dos veces cuenta UNO, $1.000, 2 casos', l.total === 1 && l.people[0].accounts.length === 3 && l.people[0].times === 1 && l.people[0].amount === 1000 && l.people[0].cases.length === 2 && l.people[0].cases.every((c) => c.sent), l);
    for (const [via, total] of [['manual', 1], ['devolución', 0]]) { const [k, q] = pair('block'); await k.ledger.markCharged('a.com', ['c:' + cz8], { username: 'ana', via }); await q.F._sharedReceiptCheck(cc('otro')); await w20(); l = await rep(q);
      t(`lista de repetidos: allá solo está la transferencia (${via}) ⇒ ${total ? 'no dice que lo mandaron dos veces' : 'no aparece'}`, l.total === total && (!total || l.people[0].cases[0].sent === false), l); }
    x.flags ? (x.flags.sharedLedger = false) : (x.cfg.features.sharedLedger = false); t('lista de repetidos: apagado ⇒ 404', (await x.call('GET /api/admin/shared-ledger/repeats')).code === 404);
  }
  for (const [st, re] of [['charged', /YA SE CARGÓ en a\.com \(@ana\)/], ['claimed', /está tomada \(sin terminar\) en a\.com/]]) { // el comprobante llegó a la otra app ANTES de prender el registro: allá no quedó anotado, la transferencia sí
    const [x, y] = pair('block'), cz9 = 'D4RO172VPXOW8MKD2KJ3QE'; if (st === 'charged') await x.ledger.markCharged('a.com', ['c:' + cz9], { username: 'ana' }); else await x.ledger.claim('a.com', ['c:' + cz9], { username: 'ana' });
    await y.F._sharedReceiptCheck({ imageHash: 'zz', coelsaCode: cz9, userId: 'u2', username: 'otro2', amount: 7700 }); t(`comprobante de una transferencia que otra app tiene (${st}) ⇒ avisa al llegar`, y.notes.filter((n) => re.test(n)).length === 1 && y.notes.length === 1, y.notes); }
  console.log(`\n${ok} OK, ${fail} fallas`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
