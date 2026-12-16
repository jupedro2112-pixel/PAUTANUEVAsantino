// Test: el piloto automático crea lotes con bono que pasan la validación de _createNotifBatchFromBody.
// Uso: node scripts/test-autopilot-rollover.js
const fs = require('fs');
const assert = require('assert');
const repo = process.argv[2] || require('path').join(__dirname, '..');
const src = fs.readFileSync(repo + '/server.js', 'utf8');
let ok = 0, fail = 0;
function t(name, fn) { try { const r = fn(); if (r && r.then) { r.then(() => { ok++; console.log('✓ ' + name); }, (e) => { fail++; console.log('✗ ' + name + ' — ' + e.message); }); return; } ok++; console.log('✓ ' + name); } catch (e) { fail++; console.log('✗ ' + name + ' — ' + e.message); } }
// Recorto la validación del rollover y la ejecuto sobre varios bodies.
const m = src.match(/let rolloverX = 0;\n    if \(giftType === 'fixed' \|\| \(giftType === 'percent' && applyMode === 'auto'\)\) \{[\s\S]*?rolloverX = Math\.round\(rolloverX\);/);
t('se encuentra la validación', () => assert.ok(m));
const run = (b) => {
  const giftType = b.giftType, applyMode = b.applyMode;
  const res = { http: 200, body: null, status(c) { this.http = c; return this; }, json(o) { this.body = o; return this; } };
  const f = new Function('b', 'giftType', 'applyMode', 'res', m[0] + '\n }\n return { rolloverX };');
  const r = f(b, giftType, applyMode, res);
  return r && r.http ? { err: r.body.error } : r;
};
t('sin rolloverX (piloto viejo, payload guardado) → 2 (default del panel)', () => assert.deepStrictEqual(run({ giftType: 'percent', applyMode: 'auto' }), { rolloverX: 2 }));
t('rolloverX vacío → 2', () => assert.deepStrictEqual(run({ giftType: 'percent', applyMode: 'auto', rolloverX: '' }), { rolloverX: 2 }));
t('rolloverX 0 explícito → 0', () => assert.deepStrictEqual(run({ giftType: 'percent', applyMode: 'auto', rolloverX: 0 }), { rolloverX: 0 }));
t('rolloverX 5 → 5', () => assert.deepStrictEqual(run({ giftType: 'percent', applyMode: 'auto', rolloverX: 5 }), { rolloverX: 5 }));
t('rolloverX inválido → error', () => assert.ok(run({ giftType: 'percent', applyMode: 'auto', rolloverX: 'abc' }).err));
t('rolloverX 99 → error', () => assert.ok(run({ giftType: 'fixed', rolloverX: 99 }).err));
t('el piloto manda rolloverX: 2 en sus bonos', () => assert.ok(/applyMode: 'auto', applyScope: 'first', rolloverX: 2, title: fill\(title\)/.test(src)));
// #367: el rollover del piloto se elige en COMANDOS y se aplica al salir cada tanda.
const blk = (src.split('// ===== #367 ROLLOVER DEL PILOTO AUTOMÁTICO =====')[1] || '').split('// ===== fin #367 ROLLOVER DEL PILOTO AUTOMÁTICO =====')[0];
t('#367 bloque presente', () => assert.ok(blk.length > 200));
t('#367 de fábrica x2 y solo opciones válidas', () => {
  const f = new Function('getConfig', 'BONUS_ROLLOVER_OPTIONS', blk.split('async function _platformBonusMultipliers')[0] + '\n return getAutopilotRollover;');
  const mk = (v) => f(async () => v, [0, 2, 3, 5, 10]);
  return Promise.all([mk(null)(), mk({ x: 5 })(), mk({ x: 7 })(), mk({ x: 0 })()]).then((r) => assert.deepStrictEqual(r, [2, 5, 2, 0]));
});
t('#367 guardar: solo admin general y valida contra la plataforma', () => {
  assert.ok(/if \(req\.user\.role !== 'admin'\) return res\.status\(403\)/.test(blk));
  assert.ok(/allowed && !allowed\.includes\(x\)/.test(blk));
});
t('#367 la tanda del piloto toma el rollover de COMANDOS al salir (ajustado a lo permitido)', () => assert.ok(src.includes("if (c.autoKey && pl.giftType === 'percent' && pl.applyMode === 'auto') pl.rolloverX = _autopilotRolloverSnap(await getAutopilotRollover(), await _platformBonusMultipliers());\n  const r = await SCHED_ADAPTER.createBatch(pl, user);")));
const adm = fs.readFileSync(repo + '/public/adminprivado2026/admin.js', 'utf8'), html = fs.readFileSync(repo + '/public/adminprivado2026/index.html', 'utf8');
t('#367 card en el panel', () => { assert.ok(/id="apRolloverForm"/.test(html) && /onclick="saveAutopilotRollover\(\)"/.test(html)); assert.ok(/window\.saveAutopilotRollover = saveAutopilotRollover/.test(adm) && /loadAutopilotRollover\(\); \/\/ #367/.test(adm)); });
t('#367b no permitido ⇒ el permitido más cercano hacia arriba', () => {
  const f = new Function(blk.split('app.get(')[0].replace(/^[\s\S]*?(function _autopilotRolloverSnap)/, '$1') + '\n return _autopilotRolloverSnap;')();
  assert.deepStrictEqual([f(3, [0, 2, 5, 10]), f(2, [0, 2, 5]), f(10, [0, 2, 5]), f(3, null)], [5, 2, 5, 3]);
});
t('#367b guardar mira el resultado de setConfig', () => assert.ok(/if \(!\(await setConfig\('autopilotRollover'/.test(blk)));
setTimeout(() => { console.log(`${ok} OK · ${fail} fallas`); process.exit(fail ? 1 : 0); }, 50);

