// Test #368 (réplica #279c de BUFFALOGIROX): las altas PÚBLICAS nunca vinculan un jugador que ya existe en 1girox
// (no prueban su clave). El login sí vincula, pero después de validar la clave contra 1girox.
// Uso: node scripts/test-signup-no-link.js
const fs = require('fs');
const assert = require('assert');
const repo = process.argv[2] || require('path').join(__dirname, '..');
const src = fs.readFileSync(repo + '/server.js', 'utf8');
let ok = 0, fail = 0;
function t(name, fn) { try { fn(); ok++; console.log('✓ ' + name); } catch (e) { fail++; console.log('✗ ' + name + ' — ' + e.message); } }
// Cuerpo de una ruta: desde su app.post hasta la próxima ruta de primer nivel.
function route(path) {
  const i = src.indexOf("app.post('" + path + "'");
  assert.ok(i >= 0, 'no se encuentra ' + path);
  const rest = src.slice(i + 10);
  const j = rest.search(/\napp\.(get|post|put|patch|delete)\(/);
  return src.slice(i, i + 10 + (j < 0 ? rest.length : j));
}
function rejectBeforeCreate(body, varName, status, msg) {
  const re = new RegExp('if \\(' + varName + '\\.alreadyExists\\)[\\s\\S]{0,300}?res\\.status\\(' + status + '\\)\\.json\\(\\{ error: \'' + msg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\'');
  const m = re.exec(body);
  assert.ok(m, 'falta el rechazo ' + status + ' por alreadyExists');
  for (const k of ['User.create(', 'ChatStatus', 'ReferralEvent']) {
    const p = body.indexOf(k);
    if (p >= 0) assert.ok(m.index < p, 'el rechazo tiene que ir ANTES de ' + k);
  }
}
const reg = route('/api/auth/register');
t('/api/auth/register rechaza alreadyExists (400) antes de crear nada', () => rejectBeforeCreate(reg, 'jgResult', 400, 'Ese nombre de usuario ya está en uso. Elegí otro.'));
const rq = route('/api/auth/register-quick');
t('/api/auth/register-quick sigue cerrado con 410', () => assert.ok(/^app\.post\('\/api\/auth\/register-quick'[^\n]*\n\s*return res\.status\(410\)/.test(rq)));
t('/api/auth/register-quick (si se reabre) rechaza alreadyExists antes de crear', () => rejectBeforeCreate(rq, 'jgResult', 400, 'Ese nombre de usuario ya está en uso. Elegí otro.'));
const land = route('/api/landing/signup');
t('/api/landing/signup (master) rechaza alreadyExists (409) antes de crear', () => rejectBeforeCreate(land, 'r', 409, 'No pudimos crear tu cuenta con ese nombre. Probá de nuevo.'));
t('/api/landing/signup (key de publicista) rechaza todo !success (incluye alreadyExists)', () => {
  assert.ok(/createUserAsPublisher\(campaign\.code[\s\S]{0,80}?\n\s*if \(!r\.success\) \{[\s\S]{0,250}?return res\.status\(400\)/.test(land));
});
t('ninguna alta pública deja pasar alreadyExists como éxito sin rechazarlo después', () => {
  for (const [n, b, v] of [['register', reg, 'jgResult'], ['register-quick', rq, 'jgResult'], ['landing', land, 'r']]) {
    assert.ok(b.includes('if (' + v + '.alreadyExists)'), n);
  }
});
const login = route('/api/auth/login');
t('login: crea la cuenta local "linked" solo después de validar la clave en 1girox', () => {
  const v = login.indexOf('if (!gxAuth.valid)');
  const c = login.indexOf("giroxSyncStatus: 'linked'");
  assert.ok(v >= 0 && c > v, 'el login tiene que validar la clave antes de vincular');
  assert.ok(/if \(!gxAuth\.valid\) \{[\s\S]{0,200}?res\.status\(401\)/.test(login));
});
setTimeout(() => { console.log(`\n${ok} ok, ${fail} fallas`); process.exit(fail ? 1 : 0); }, 10);
