#!/usr/bin/env node
/**
 * #359 Bono general de carga (réplica #267/#268/#270 de BUFFALOGIROX) — test en frío (sin red ni Mongo).
 * Recorta de server.js la fecha de fin, el cálculo del monto, la config y `_generalBonusFor` (con la plataforma
 * simulada) y verifica los candados del cableado en la carga manual y en la automática del banco.
 * Si se renombran esas funciones / marcadores, actualizar acá.
 * Uso: node scripts/test-general-bonus.js
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
function cut(name, prefix) {
  const i = src.indexOf((prefix || 'function ') + name + '(');
  if (i < 0) throw new Error('no encontré ' + name);
  let d = 0; const j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); } }
  throw new Error('sin cierre: ' + name);
}
function cutConst(name) {
  const i = src.indexOf('const ' + name + ' = ');
  if (i < 0) throw new Error('no encontré ' + name);
  return src.slice(i, src.indexOf('\n', i)); // la declaración ocupa UNA línea
}
let ok = 0, bad = 0;
const t = (name, cond) => { if (cond) ok++; else { bad++; console.log('✗ ' + name); } };

// ---------- entorno simulado ----------
const S = {
  cfg: null, platform: { success: true, config: { bonus: { fixed_min: 0, fixed_max: 0, multipliers: [0, 1, 3, 5] } } },
  balance: { success: true, balance: 0 }, balanceDelayMs: 0, balanceCalls: 0
};
const ctx = {
  console, Date, Math, Number, String, Promise, setTimeout, Array, Object, isFinite, JSON,
  logger: { info() {}, warn() {}, error() {} },
  getConfig: async (k, def) => (k === 'generalDepositBonus' ? S.cfg : def),
  girox: {
    getPlatformConfig: async () => S.platform,
    getUserBalance: async () => { S.balanceCalls++; if (S.balanceDelayMs) await new Promise((r) => setTimeout(r, S.balanceDelayMs)); return S.balance; }
  }
};
vm.createContext(ctx);
vm.runInContext([
  cutConst('GENERAL_DEPOSIT_BONUS_DEFAULT').replace(/^const /, 'var '),
  cutConst('GENERAL_BONUS_BALANCE_TIMEOUT_MS').replace(/^const /, 'var ').replace(/= \d+/, '= 150'), // 150 ms en el test
  cut('_generalBonusUntilMs'), cut('_generalBonusAmount'), cut('_generalBonusRuleText'),
  cut('getGeneralDepositBonusConfig', 'async function '), cut('_generalBonusFor', 'async function ')
].join('\n'), ctx);
const until = ctx._generalBonusUntilMs, amt = ctx._generalBonusAmount;

(async () => {
  // ---------- fecha de fin ----------
  t('fin del día 30-nov en hora argentina', until('2026-11-30') === Date.UTC(2026, 11, 1, 3, 0, 0) - 1);
  t('el último minuto del día todavía vale', new Date('2026-12-01T02:59:00Z').getTime() < until('2026-11-30'));
  t('pasada la medianoche argentina ya no vale', new Date('2026-12-01T03:00:00Z').getTime() > until('2026-11-30'));
  t('31 de noviembre no existe', until('2026-11-31') === null);
  t('30 de febrero no existe', until('2026-02-30') === null);
  t('mes 13 no existe', until('2026-13-01') === null);
  t('texto roto', until('30/11/2026') === null && until('') === null && until(null) === null);
  t('31 de diciembre vale', until('2026-12-31') === Date.UTC(2027, 0, 1, 3, 0, 0) - 1);
  // ---------- monto ----------
  t('20% sin tope', amt(10000, { pct: 20, capArs: 0, excessPct: 0 }) === 2000);
  t('20% hasta 50.000 y 5% del resto', amt(100000, { pct: 20, capArs: 50000, excessPct: 5 }) === 12500);
  t('con tope y resto en 0 el bono se frena en el tope', amt(100000, { pct: 20, capArs: 50000, excessPct: 0 }) === 10000);
  t('carga menor al tope', amt(1000, { pct: 20, capArs: 50000, excessPct: 5 }) === 200);
  t('redondeo hacia abajo', amt(999, { pct: 15, capArs: 0, excessPct: 0 }) === 149);
  t('carga 0 o inválida no da bono', amt(0, { pct: 20, capArs: 0, excessPct: 0 }) === 0 && amt('x', { pct: 20, capArs: 0, excessPct: 0 }) === 0);

  // ---------- config ----------
  const futureDay = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const pastDay = new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10);
  S.cfg = null;
  t('sin config: APAGADO', (await ctx.getGeneralDepositBonusConfig()).active === false);
  S.cfg = { enabled: true, pct: 20, untilDate: null };
  t('prendido sin fecha de fin: NO activo', (await ctx.getGeneralDepositBonusConfig()).active === false);
  S.cfg = { enabled: true, pct: 20, untilDate: pastDay };
  t('fecha vencida: se apaga solo', (await ctx.getGeneralDepositBonusConfig()).active === false);
  S.cfg = { enabled: true, pct: 20, untilDate: futureDay, rolloverX: 999, maxBalanceArs: -5 };
  let c = await ctx.getGeneralDepositBonusConfig();
  t('prendido con fecha futura: activo', c.active === true);
  t('rollover fuera de rango ⇒ el general (null)', c.rolloverX === null);
  t('saldo máximo inválido ⇒ 0 (no mira)', c.maxBalanceArs === 0);

  const user = { id: 'u1', username: 'pepe' };
  // ---------- va el mayor ----------
  S.cfg = { enabled: true, pct: 20, capArs: 0, excessPct: 0, untilDate: futureDay, rolloverX: null, maxBalanceArs: 0 };
  let r = await ctx._generalBonusFor(user, 10000, 0);
  t('sin otro bono: va el general', r.amount === 2000 && r.mult === null);
  r = await ctx._generalBonusFor(user, 10000, 1999);
  t('general mayor que el otro: va el general', r.amount === 2000);
  r = await ctx._generalBonusFor(user, 10000, 2000);
  t('empate: queda el otro', r.amount === 0);
  r = await ctx._generalBonusFor(user, 10000, 5000);
  t('otro mayor: queda el otro', r.amount === 0);
  S.cfg = { ...S.cfg, enabled: false };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('apagado: nada', r.amount === 0);
  S.cfg = { ...S.cfg, enabled: true };

  // ---------- límites de bono de la plataforma (#270) ----------
  S.platform = { success: true, config: { bonus: { fixed_min: 3000, fixed_max: 0, multipliers: [0, 3] } } };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('debajo del mínimo de la plataforma: sin general + nota', r.amount === 0 && /menor al mínimo/.test(r.rangeNote));
  r = await ctx._generalBonusFor(user, 10000, 5000);
  t('debajo del mínimo pero perdía igual: sin nota', r.amount === 0 && r.rangeNote === '');
  S.platform = { success: true, config: { bonus: { fixed_min: 0, fixed_max: 1500, multipliers: [0, 3] } } };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('arriba del máximo: se recorta al máximo + nota', r.amount === 1500 && /como máximo/.test(r.rangeNote));
  r = await ctx._generalBonusFor(user, 10000, 1500);
  t('recortado empata con el otro: queda el otro, sin nota', r.amount === 0 && r.rangeNote === '');
  S.platform = { success: false };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('config de la plataforma ilegible: va como sale', r.amount === 2000);

  // ---------- rollover propio ----------
  S.platform = { success: true, config: { bonus: { fixed_min: 0, fixed_max: 0, multipliers: [0, 3, 5] } } };
  S.cfg = { ...S.cfg, rolloverX: 5 };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('rollover propio permitido: viaja', r.amount === 2000 && r.mult === 5);
  S.cfg = { ...S.cfg, rolloverX: 7 };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('rollover propio NO permitido: el de siempre (null), el bono va igual', r.amount === 2000 && r.mult === null);
  S.cfg = { ...S.cfg, rolloverX: null };

  // ---------- saldo máximo (#268) ----------
  S.cfg = { ...S.cfg, maxBalanceArs: 500 };
  S.balance = { success: true, balance: 800 }; S.balanceCalls = 0;
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('saldo ≥ tope: sin general + nota', r.amount === 0 && /tenía \$800/.test(r.skippedNote));
  S.balance = { success: true, balance: 100 };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('saldo < tope: va el general', r.amount === 2000 && !r.skippedNote && !r.uncheckedNote);
  S.balance = { success: false };
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('saldo ilegible: va CON el bono + nota "sin revisar"', r.amount === 2000 && /SIN revisar/.test(r.uncheckedNote));
  S.balance = { success: true, balance: 0 }; S.balanceDelayMs = 400;
  const t0 = Date.now();
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('saldo lento: no espera más que el tope y va CON el bono', r.amount === 2000 && /SIN revisar/.test(r.uncheckedNote) && Date.now() - t0 < 380);
  S.balanceDelayMs = 0; S.balanceCalls = 0;
  r = await ctx._generalBonusFor(user, 10000, 9000);
  t('si el general pierde, ni siquiera se lee el saldo', r.amount === 0 && S.balanceCalls === 0);
  S.cfg = { ...S.cfg, maxBalanceArs: 0 }; S.balanceCalls = 0;
  r = await ctx._generalBonusFor(user, 10000, 0);
  t('saldo máximo 0: no se lee el saldo', r.amount === 2000 && S.balanceCalls === 0);

  // ---------- cableado (estructural) ----------
  const dep = src.slice(src.indexOf("app.post('/api/admin/deposit'"), src.indexOf("app.post('/api/admin/deposit'") + 30000);
  // (hasta la función siguiente: el recorte por llaves se confunde con las regex de adentro)
  const hg = src.slice(src.indexOf('async function hgcashAutoCarga('), src.indexOf('async function hgcashMatchFromMovement('));
  t('manual: compite contra el bono del cajero o el automático (+ lote no reservado)', /_genCompeting = _agentBonusTyped > 0 \? _agentBonusTyped\s*: Math\.max\(_autoBonus, _loteClaim \? 0 : await _peekAutoPromoAmount\(user, amount\)\)/.test(dep));
  t('manual: si gana el general se liberan las reservas (ruleta / historia / lote)', /if \(_genBonus > 0\) \{[\s\S]{0,1600}revertDailyRoulettePercent[\s\S]{0,200}revertWelcomeRoulettePercent[\s\S]{0,1000}revertStoryBonus[\s\S]{0,200}revertAutoPromoPercent/.test(dep));
  t('manual: rollover propio con ignoreGlobalRollover', /_gen\.mult != null \? \{ ignoreGlobalRollover: true \}/.test(dep));
  t('manual: con el general no se gasta la ruleta / la promo / el fueguito', (dep.match(/!\(_genBonus > 0\)/g) || []).length >= 3);
  t('manual: Bonificación propia del general', /kind: 'general_deposit'/.test(dep));
  t('manual: el mensaje informa el rollover propio', /rolloverX: \(_genBonus > 0 && _gen\.mult != null\) \? _gen\.mult : null/.test(dep));
  t('auto: multicuenta por banco ⇒ sin general', /const _genHg = _dupBank \? \{ amount: 0 \}/.test(hg));
  t('auto: si gana el general se liberan las reservas (ruleta / historia / lote)', /if \(_genHgBonus > 0\) \{[\s\S]{0,1600}revertDailyRoulettePercent[\s\S]{0,1200}revertStoryBonus[\s\S]{0,300}revertAutoPromoPercent/.test(hg));
  t('auto: rollover propio con ignoreGlobalRollover', /_genHg\.mult != null \? \{ ignoreGlobalRollover: true \}/.test(hg));
  t('auto: charged=true apenas la plataforma confirma', hg.indexOf('charged = true;') > hg.indexOf('if (!result.success) {') && hg.indexOf('charged = true;') < hg.indexOf('let _hgBonusApplied'));
  t('auto: duplicado con bono distinto / no informado ⇒ nada se consume', /if \(result\.duplicate\) \{[\s\S]{0,1500}_hgDupUnsure = true;[\s\S]{0,200}_hgBonusApplied = false;/.test(hg));
  t('auto: duplicado con el MISMO bono ⇒ camino normal', /Math\.abs\(_hgDupKnown - _hgBonus\) < 1/.test(hg));
  t('auto: la carga registra el bono informado en un duplicado dudoso', /bonus: _hgBonusFinal/.test(hg));
  t('auto: Bonificación propia del general', /kind: 'general_deposit'/.test(hg));
  t('tipo general_deposit en _recordAppliedBonusTx', /general_deposit:\s*\{ source: 'general_deposit_bonus'/.test(cut('_recordAppliedBonusTx', 'async function ')));
  t('el POST es solo del admin general', /app\.post\('\/api\/admin\/general-deposit-bonus'[\s\S]{0,200}req\.user\.role !== 'admin'/.test(src));
  t('el bono general requiere fecha de fin para estar activo', /c\.active = c\.enabled === true && c\.pct > 0 && !!c\.untilMs && Date\.now\(\) < c\.untilMs/.test(src));
  // ---------- #359b correcciones de la auditoría ----------
  const depAll = src.slice(src.indexOf("app.post('/api/admin/deposit'"), src.indexOf("app.post('/api/admin/deposit'") + 60000);
  const genBlk = (s, open) => { const i = s.indexOf(open); let d = 0; for (let k = s.indexOf('{', i); k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}') { d--; if (!d) return s.slice(i, k + 1); } } return ''; };
  const depGen = genBlk(dep, 'if (_genBonus > 0) {'), hgGen = genBlk(hg, 'if (_genHgBonus > 0) {');
  t('#359b manual: si gana el general la 1ª carga NO se revierte (queda retenida)', depGen.length > 0 && !/revertFirstChargeBonus/.test(depGen) && /_fcbHeldByGen = true/.test(depGen));
  t('#359b auto: si gana el general la 1ª carga NO se revierte (queda retenida)', hgGen.length > 0 && !/revertFirstChargeBonus/.test(hgGen) && /_fcbHgHeld = true/.test(hgGen));
  t('#359b manual: la 1ª carga retenida solo se revierte si la CARGA falla', /if \(_fcbHeldByGen && !result\.success && !result\.ambiguous\) \{\s*await revertFirstChargeBonus\(user\.id\);/.test(dep) && (dep.match(/_fcbHeldByGen/g) || []).length === 3);
  const hgFail = genBlk(hg, 'if (!result.success) {');
  t('#359b auto: la 1ª carga retenida se revierte UNA vez si la carga falla', /if \(_fcbHg\.claimed \|\| \(_fcbHgHeld && !result\.ambiguous\)\) await revertFirstChargeBonus\(user\.id\)/.test(hgFail) && (hgFail.match(/revertFirstChargeBonus/g) || []).length === 1 && (hg.match(/_fcbHgHeld/g) || []).length === 3);
  t('#359b manual: sin Bonificación fantasma del cajero cuando ganó el general', /if \(parseFloat\(bonus\) > 0 && bonusJgResult\?\.success && !\(_genBonus > 0\)\) \{/.test(depAll));
  t('#359b manual: requestedBonus y el log "BONUS FALLÓ" usan el bono efectivo', /requestedBonus: _effectiveBonus/.test(depAll) && /bonus=\$\$\{_effectiveBonus\}/.test(dep));
  t('#359b manual: el cartel de la PWA usa el rollover propio del general', /_bp\.rolloverX = \(_genBonus > 0 && _gen\.mult != null\) \? _gen\.mult : await applyGlobalRollover/.test(depAll));
  t('#359b auto: carga acreditada con error local ⇒ auto_charged + chargeError ACREDITADA + nota "NO la cargues de nuevo"', /if \(charged\) \{[\s\S]{0,1500}matchStatus: 'auto_charged', matchedUserId: user\.id, matchedUsername: user\.username, chargeError: `ACREDITADA[\s\S]{0,600}NO la cargues de nuevo/.test(hg) && !/if \(charged\) \{[\s\S]{0,1500}matchStatus: 'needs_review'/.test(hg));
  const _post = src.slice(src.indexOf("app.post('/api/admin/general-deposit-bonus'"), src.indexOf("app.post('/api/admin/general-deposit-bonus'") + 6000);
  t('#359b apagar no valida nada contra la plataforma (corta antes del rollover)', _post.indexOf('if (b.enabled !== true) {') > 0 && _post.indexOf('if (b.enabled !== true) {') < _post.indexOf('getPlatformConfig') && _post.indexOf('if (b.enabled !== true) {') < _post.indexOf('status(400)'));
  t('#359b al guardar el rollover se consulta la lista fresca', /getPlatformConfig\(\{ force: true \}\)/.test(_post));
  t('#359b el lote solo se consulta con el bono general activo', /async function _peekAutoPromoAmount\(user, amount\) \{\s*try \{[\s\S]{0,200}if \(!\(await getGeneralDepositBonusConfig\(\)\)\.active\) return 0;/.test(src));
  const adm = fs.readFileSync(path.join(__dirname, '..', 'public', 'adminprivado2026', 'admin.js'), 'utf8');
  t('#359b panel: el botón Guardar del bono general solo para el admin general', /getElementById\('gbSaveBtn'\); if \(sb\) sb\.style\.display = _gbIsAdmin/.test(adm) && /id="gbSaveBtn"/.test(fs.readFileSync(path.join(__dirname, '..', 'public', 'adminprivado2026', 'index.html'), 'utf8')));
  const dups = (src.match(/^(async )?function [A-Za-z0-9_$]+/gm) || []).map((s) => s.split(' ').pop());
  t('ninguna función declarada dos veces en server.js', new Set(dups).size === dups.length);

  console.log(`\n${bad ? '❌' : '✅'} bono general: ${ok} OK, ${bad} con error`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
