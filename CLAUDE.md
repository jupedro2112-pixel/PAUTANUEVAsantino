# CLAUDE.md — Contexto del proyecto VIPCARGASANTINO

> ⚠️ **LEER PRIMERO (continuidad entre sesiones).** El owner trabaja en **Tails sin
> almacenamiento persistente**: al reiniciar la PC se borra TODO lo local y vuelve a
> clonar este repo desde GitHub. Por eso el contexto vive ACÁ (en el repo), no en la
> memoria local del asistente.
>
> **REGLA PERMANENTE (los 3 docs vivos):** tras cada cambio significativo (feature,
> fix importante, decisión de diseño) mantené actualizados:
>   1. `WORKLOG.md` — QUÉ se hizo y por qué (diario de sesiones, entrada numerada).
>   2. `docs/ARCHITECTURE.md` — CÓMO funciona (si el cambio altera un flujo, modelo,
>      endpoint o agrega una trampa nueva, reflejalo ahí; corregí lo que quede stale).
>   3. `CLAUDE.md` (este archivo) — solo si cambió algo del CONTEXTO de arranque
>      (estructura, gotchas de primer nivel, reglas de trabajo).
> Commiteá y pusheá a GitHub para que la próxima sesión pueda seguir donde se dejó.
> Esta regla aplica siempre, sin que el owner tenga que pedirlo cada vez. El objetivo:
> que una sesión nueva en Tails sepa TODO leyendo estos docs, sin re-analizar el repo.
>
> Al iniciar una sesión nueva: leé `WORKLOG.md` (estado actual) y `docs/ARCHITECTURE.md`
> (mapa completo de modelos, flujos, front y trampas — actualizado 2026-07-09 tras una
> lectura de punta a punta del repo). Antes de modificar un flujo central, leé además
> el código puntual del área. El código es la verdad; los docs son el mapa.

---

## Qué es

Backend de una **sala de juegos** (mercado argentino) que opera como wrapper sobre la
plataforma externa **1girox** (Partner API REST/JSON; panel en `admin.1girox.com`).
Capta usuarios, los crea en la plataforma por API, gestiona cargas/retiros vía CBU,
reembolsos, ruleta, fueguito, referidos y campañas/publicistas. UX en PWA con
notificaciones push (FCM).

> **Migración 2026-07-31:** antes el wrapper era sobre **JUGAYGANA**
> (`admin.agentesadmin.bet`). Los 4 clientes viejos (`jugaygana.js`,
> `jugaygana-movements.js`, `src/services/jugayganaService.js`,
> `jugayganaPublisherSessions.js`) + `referralRevenueService.js` y
> `jugayganaUserLinkService.js` **siguen en el repo pero YA NADIE los importa**: se
> conservan sólo para poder revertir. No agregarles features ni tomarlos de referencia.

**Stack:** Node 20 · Express · MongoDB (Atlas) · Mongoose · Socket.IO (+ Redis adapter
para multi-instancia en AWS EB) · Firebase Admin (FCM) · AWS SNS (SMS OTP).
Deploy: AWS Elastic Beanstalk. Dominio público: vipcargas.com. Git user: jupedro2112-pixel.

## Estructura

- `server.js` (~23k líneas) — entry point. ~180 rutas, authMiddleware inline (~L2477),
  Socket.IO (~L7325), motores cron por setInterval (~L14100+), bootstrap async con SSM
  (final del archivo). Comentario dice "en migración" pero en la práctica sigue
  creciendo acá. (Los números de línea derivan con cada cambio — usar grep.)
- `config/database.js` — el `connectDB` que server.js realmente usa (TTL de mensajes,
  proxy a /src/models). **OJO: hay DOS connectDB** (este y `src/models/index.js`); el
  segundo NO se usa desde server.js. No tocar schemas en config/database.js (sólo
  define ExternalUser y UserActivity; el resto es proxy a /src/models).
- `src/services/giroxService.js` — **cliente ÚNICO de la Partner API** (altas, saldo,
  cargas, retiros, bonos, cambio de clave y login único/SSO).
- `src/services/giroxUserLinkService.js` — resuelve y cachea `User.giroxUserId`.
- `src/services/dniCbu.js` + bloque `#242 CBU POR DNI` de `server.js` — 🪪 CBU por DNI (#361, llave `dniCbu`, APAGADA de fábrica). Detalle en `docs/ARCHITECTURE.md` §12.
- `src/services/sharedLedger.js` + bloque `#251 REGISTRO COMPARTIDO` de `server.js` — 🔗 registro compartido de transferencias entre apps (#369, llave `sharedLedger`, APAGADA de fábrica). Detalle en `docs/ARCHITECTURE.md` §13.
- `src/services/finproService.js` — cliente de Finpro, el SEGUNDO banco con API (#349; hgcash es el primero). Detalle en `docs/ARCHITECTURE.md` §11.
- `src/services/giroxPublisherKeys.js` — alta de jugadores con la API key del publicista.
- `src/utils/periodRanges.js` — rangos de fecha (ayer / semana / mes) en hora argentina.
- `jugaygana*.js` + `referralRevenueService.js` + `jugayganaUserLinkService.js` —
  **muertos**, sin consumidores. Ver la nota de migración arriba.
- 🪦 **Docs de réplica/espec entre repos ELIMINADOS** (owner 2026-10-19, #336): no hay más
  `docs/replicas/`, `REPLICA-*.md` ni `ESPEC-*.md` — quedaron viejos. Si hay que pasar algo
  a otra repo, se genera en el momento desde el código y no se guarda acá.
- `docs/CLONACION-PASO-A-PASO.txt` — runbook probado para clonar TODO el proyecto a
  otra cuenta AWS desde CloudShell (usa `scripts/aws-export-config.sh` +
  `scripts/aws-bootstrap-clone.sh`, etapas iam/ssm/redis/cert/eb/sg/https/deploy).
  `docs/CLONACION-EC2.md` = bitácora de la clonación del 2026-09-08 (cuenta
  `zamuxavier`, dominio auto1girox.com).
- `src/models/` — schemas Mongoose canónicos (fuente de verdad).
- `src/services/` — lógica (referidos, notificaciones, otp, metaCapi, fbAds, hgcash,
  comprobantes IA, analítica publicistas…).
- `landing/` — landing de pauta. ⚠️ **La sirve VERCEL, no EB** (proyecto conectado a este
  repo, raíz = `landing/`, dominio `grupogirox.com`; se publica con el push). Cambios de
  comportamiento de la landing van en `landing/` (HTML o `landing/vercel.json`), no en rutas
  `/landing/` de `server.js` (por ahí no entra nadie — error del #326, corregido en #331).
- `public/` — PWA del cliente (namespace global `window.VIP`, SW único
  `firebase-messaging-sw.js`). `public/adminprivado2026/` — panel admin (~14k líneas
  de admin.js, cookie httpOnly, SW propio `admin-sw.js` con scope /adminprivado2026/).

## Cosas que NO hay que romper (gotchas)

- **CBU por DNI (#361, réplica #242 de AUTOREEMBOLSOSjygactivo; APAGADO de fábrica, llave `dniCbu` + `Config['dniCbu']`):** todo lugar
  NUEVO que le muestre o le valide el CBU a un cliente pasa por la función central `_cbuForUser(userId)` (nunca `getConfig('cbu')`
  directo). El especial vive solo en `Config['dniCbu']`: no sumarlo a `Config['cbu']`, a la rotación ni a las cuentas de un banco (es
  una cuenta SIN carga automática). `User.dni` guarda SIEMPRE el DNI (nunca CUIT/CUIL), sale solo de `dniCbu.dniFromIdDoc` sobre un
  campo de ORIGEN, jerarquía manual > banco > comprobante, sin pisar. **Defensas que no se aflojan sin el owner:** el banco enseña solo
  con la carga AUTOMÁTICA de una entrante (acá: `auto_charged` + `matchedComprobanteId`, `_dniCbuAutoLink` — este repo no tiene
  `chargeSource`; un camino nuevo que vincule a mano NO puede enseñar; nunca un saliente); el comprobante solo si el DESTINO leído es una
  cuenta nuestra y el origen / ordenante no somos nosotros; Finpro solo con clave de origen inequívoca o la marca `fromCUITSource`.
  Sin la lista automática de documentos NUESTROS (`own.autoOk === false`) ninguna fuente automática aprende (`own_unknown`, #242c/d).
  Aprender el DNI va SIN `await` en los flujos de carga. Los campos `dni*` / `cbuMode*` son `select:false`: no mandarlos a la app, a
  publicistas ni a un log en claro (`maskDni`); las notas internas del chat no llevan el DNI (las ve `comunidad`). Un comprobante al
  CBU especial nace `special_cbu` (fuera del matcheo y del barrido de comprobantes sin carga) y abre el chat. No renombrar
  `// ===== #242 CBU POR DNI` / `// ===== fin #242 CBU POR DNI =====`. **#363 (réplica #244):** hasta 3 cuentas especiales con tope diario /
  mensual que rotan (`dniCbu.pickAccount`, sin estado); lo cargado sale de las cargas MANUALES marcadas con `_dniCbuDepositAcct`
  (`metadata.dniCbuAcct`): un flujo nuevo de carga manual tiene que marcarlas. Detalle en `docs/ARCHITECTURE.md` §12. Test: `node scripts/test-dni-cbu.js`.

- **Registro compartido entre apps (#369, réplica #251 de AUTOREEMBOLSOSjygactivo; APAGADO de fábrica, llave `sharedLedger` +
  `Config['sharedledger'].mode` `warn`|`block`):** todo camino NUEVO que acredite una transferencia del banco llama a `_sharedClaim` antes
  de `girox.depositToUser` y suelta (`await _sharedRelease`, ANTES de devolver la transferencia) solo si la carga SEGURO no salió: no se
  llegó a la plataforma o `_sharedCleanReject(result)`. Timeout, red, 409, 429, 5xx, un 4xx sin código de la API (403 de Cloudflare),
  `rate_limited_local` o excepción ⇒ el reclamo QUEDA. La carga a mano suelta con `_sharedManualRelease` (acá no reserva la transferencia) y una
  con un intento propio sin resolver (`_sharedDoubt`) nunca se cierra sola como duplicada (#369b).
  `src/services/sharedLedger.js` es el protocolo COMÚN de todas las apps: copia exacta del origen, no editarlo acá solo; tampoco cambiar
  `_normName` / `_bankFromKey` ni el formato de `movementId` (las apps dejan de reconocerse). `BANK_SHARED_URI` va en los secrets: nunca en
  el repo, el panel ni un log. Cada app necesita un nombre distinto (`BANK_SHARED_APP` o el dominio de `PUBLIC_BASE_URL`; ojo con un clon
  que comparta SSM). No renombrar `// ===== #251 REGISTRO COMPARTIDO` / su `fin`. Detalle en `docs/ARCHITECTURE.md` §13.
  Test: `node scripts/test-shared-ledger.js`.

- **Página del casino (#346):** se cambia en COMANDOS → `/sys_casino_url` (vacío = 1girox.com). El SSO sigue: `createSession`
  re-apunta el dominio del `redirect_url` (`applyPlayDomain`) y el CSP suma ese dominio (`_setCasinoFrameOrigin`). Usar
  `girox.getPlayUrl()`, nunca "https://1girox.com" fijo en código nuevo. Test: `node scripts/test-casino-url.js`.

- **Credenciales de hgcash (#320):** además de SSM, se pueden cargar desde el panel (cifradas
  en Config con clave derivada de JWT_SECRET; panel > SSM). Cambio de cuenta hgcash = panel →
  Banco automático, sin tocar AWS. No volver a leer `process.env.HGCASH_API_TOKEN` directo:
  usar `hgcashPay.getToken()` y `_hgcashWebhookSecrets()`.
- **Cuentas hgcash (hasta 3, #347 — réplica #223/#223b de CARGASGIROXactivo):** hasta 3 cuentas cargadas desde el
  panel (cifradas en `Config['hgcashAccounts']` con clave derivada de JWT_SECRET; panel > SSM; lo de una sola cuenta de antes se
  migra solo a `a1`) y UNA activa que se rota con el botón "USAR ESTA" (card "🏦 Cuentas hgcash" de la sección **🏛️ Bancos — Configuración** del panel, #348, debajo de Comandos, solo admin general;
  la pueden tocar admin/depositor/withdrawer). La activa paga y es lo que ve el cliente (al activar se reescribe `Config['cbu']`);
  **las cargas entran por TODAS** (el webhook acepta cualquiera de los secretos y etiqueta `BankMovement.accountKey`) salvo que el
  panel diga "solo la en uso" o pause una cuenta (`incomingMode` / `incomingEnabled` → `_hgAccountReceives`; lo pausado queda pendiente en Movimientos del banco,
  no se carga solo — todo matcheo automático nuevo tiene que respetar `_hgMovementAutoOff(m)`). Un pago recuerda su cuenta
  (`hgAccountKey`): toda consulta nueva a hgcash sobre un pago existente tiene que pasar `_hgTokenFor(x.hgAccountKey)`, y todo
  flujo nuevo que pague tiene que guardar `hgAccountKey: _hgActiveKey`. No volver a leer `process.env.HGCASH_API_TOKEN` directo:
  usar `hgcashPay.getToken()` / `_hgcashWebhookSecretEntries()`.
- **Dos bancos con API: hgcash y Finpro (#349, réplica #202–#216 de AUTOREEMBOLSOSjygactivo):** tres llaves en
  **🏛️ Bancos — Configuración → 🏦 Bancos automáticos**: por dónde ENTRAN las cargas (`hgcash.enabled` / `Config['finpro'].enabled`), por dónde
  SALEN los retiros (`getBankProvider()`) y qué cuenta VE el cliente (`getBankShown()`: solo ese banco reescribe `Config['cbu']`, sin heredar
  nada de la cuenta anterior). Las cuentas Finpro (`Config['finproAccounts']`, cifradas, panel > SSM) funcionan como las de hgcash: una EN USO,
  las otras de respaldo. Reglas: un pago existente se consulta con **`_fpCtxFor(p.fpAccountKey)`**, nunca con la cuenta en uso; todo flujo
  nuevo que pague por Finpro guarda `fpAccountKey`; `_hgMovementAutoOff(m)` cubre los dos bancos (seguir usándolo); un `BankMovement` sin
  `provider` es de hgcash; **nunca se reenvía un lote de Finpro sin respuesta** (se consulta con `_finproSyncPayout`); un texto nuevo sobre una
  carga usa `_bankLabel(m.provider)`. La plata de una carga Finpro va por el MISMO `hgcashAutoCarga` (`girox.depositToUser`, `vip-hg-<coelsa>`).
  Rotación automática de cuentas (`Config['bankRotation']`, apagada por defecto; sin Telegram acá: queda en el log y en la card) y barra única
  de cuentas (`/api/admin/bank-in-use`, arriba de Bancos — Configuración). Las credenciales NO van en el repo. Detalle en
  `docs/ARCHITECTURE.md` §11. Tests: `node scripts/test-finpro-accounts.js`, `test-finpro-webhook.js`, `test-bank-rotation.js`.
- **Pagos de retiros: candado anti pago doble (#351, réplica #219 de AUTOREEMBOLSOSjygactivo — incidente 2026-11-20 de $2,4M en aquel
  proyecto):** la idempotencia del banco solo vale dentro de UNA cuenta. Todo camino que mande un retiro llama a `_payoutResendGuard(...)`
  antes de reclamarlo, `_payoutNoteSend(...)` justo antes del POST al banco y `_payoutNoteResult(...)` con la respuesta. En hgcash el token
  va EXPLÍCITO (`createCashOut({ token })`, cuenta fijada al empezar el pedido), nunca el global de "la cuenta en uso". No aflojar la espera
  de 2 minutos ni dar por "rechazado" un envío sin respuesta clara. Test: `node scripts/test-payout-guard.js`.
- **De qué cuenta sale un retiro (#358, réplica #223 de AUTOREEMBOLSOSjygactivo):** lo decide `_payoutPickSource` (elegida para ese
  retiro > `Config['payoutSource']`: en uso / fija / la de más saldo) y queda en `req._paySrc`; los dos caminos de pago usan ESA cuenta,
  no "la que está en uso", y si la cuenta elegida dejó de existir se corta (nunca se cae sola en otra). Un token de hgcash puede ver
  varias cuentas: la de un perfil la resuelve `_hgPickApiAccount` (fijada a mano `payAccountId` > CBU > titular); nunca volver a tomar
  "la primera de la lista" (al cargar un token: `_hgIdForNewToken`). Todo envío pasa la cuenta REAL del banco a `_payoutNoteSend` /
  `_payoutResendGuard` (`lastSendAccountId`, #358c); un pago nunca usa "la cuenta del último movimiento" como respaldo; para comparar
  titulares de hgcash usar `_hgNameKey` / `_hgNameContains`, no `_normName` (identidad bancaria). Antes de commitear server.js, el
  chequeo de funciones duplicadas tiene que salir vacío (lo corre `test-payout-source.js`).
  Detalle en `docs/ARCHITECTURE.md` §11.4b. Test: `node scripts/test-payout-source.js`.
- **Salientes del banco SIEMPRE vinculados (#352):** una salida que el banco informa sin vínculo a un retiro (`BankMovement.outKind:'unknown'`;
  el webhook de hgcash clasifica los salientes por `externalID` desde el #352) dispara `_alertUnknownOutbound` ("POSIBLE PAGO DOBLE" /
  "PAGADO POR FUERA" en el chat si coincide monto + CBU con un retiro; **sin Telegram acá**: si no coincide con ningún retiro queda solo en
  el log `[bank-out-externo]`). Todo flujo nuevo que saque plata del banco tiene que mandar su `externalID` / dejar `payoutId`, o va a
  alertar en falso. Un pago confirmado por Finpro manda `maybeSendFinproReceipt` (comprobante en texto con COELSA, `/sys_payout_receipt_finpro`).
- **Retiro "VERIFICANDO" (#353):** un envío a hgcash sin respuesta clara deja el retiro `failed` + `hgSendUnknown` + `verifyUntil` (3 min):
  el pago pudo haber salido. Toda ruta que pague, marque pagado, rechace o descarte un `PendingPayout` llama a `_payoutVerifyBlock(payout)`
  primero. El cartel del chat (`?status=chat`) muestra también EN PROCESO y FALLADO: no volver a esconderlos.
- **JWT_SECRET y otros secrets** se cargan desde AWS SSM en el bootstrap async, NO al
  `require()`. Por eso hay lazy getters en `src/middlewares/auth.js` y rutas.
- **IDEMPOTENCIA POR `reference` (lo más importante de la plataforma nueva).** Cargas,
  retiros y bonos llevan una `reference` única por operación. Reintentar con la MISMA
  no duplica (la API devuelve `duplicate:true`). Se rompe plata en las dos direcciones:
  si dos operaciones DISTINTAS comparten reference, la segunda **no se acredita** (el
  cliente transfiere y no recibe fichas); si la reference **cambia** entre reintentos
  del mismo pago, se paga **dos veces**. Por eso cada flujo la deriva de una llave que
  ya es única y estable (id de Transaction, periodKey del reembolso, movimiento
  bancario, id del giro/payout). Ver la tabla de prefijos `vip-*` en ARCHITECTURE §.
- **Rate limit: 60 req/min** en la Partner API. Hay un limitador local (`GIROX_MAX_RPM`,
  default 55) pero es **por proceso** → con N instancias en EB el techo real es N×55 y
  el 429 sigue siendo posible (se reintenta respetando `Retry-After`).
- **Rollover ACTIVO en la plataforma:** el jugador puede tener saldo que NO puede
  retirar. Validar retiros contra `wagering.available`, **nunca** contra `balance`.
- **El netwin sale de la Partner API** (`GET /players/{username}/stats`, v1.8), por
  username y con la misma API key. ⚠️ `netwin` POSITIVO = el jugador PERDIÓ (es la base
  del reembolso); negativo = ganó. Máximo 92 días por consulta, y el rango se evalúa
  en hora argentina del lado de la plataforma. Para varios jugadores está el batch
  (`POST /players/stats/batch`, hasta 100) — es lo que hace viable el cálculo de
  comisiones de referidos sin comerse el límite de 60 req/min.
- **Reembolsos por RANGO** (Bronce 3% / Plata 6% / Oro 10%), según lo perdido EN EL
  PERÍODO que se reclama — no un acumulado. Ver `src/utils/refundTiers.js`.
  **Diario/semanal/mensual se descuentan entre sí (#297):** el diario paga lo de AYER
  día por día; el semanal y el mensual restan la BASE ya reembolsada
  (`RefundClaim.netAmount` = base efectivamente reembolsada, no la pérdida bruta).
- **Regalos = BONO de 1girox (#266, 2026-09-07).** Ruleta (bienvenida/diaria),
  reembolsos, cashback, fueguito, rakeback, nivel VIP y comisiones de referidos van por
  `girox.creditGift()` → `POST /players/{u}/bonus` con el rollover del flujo (figuran
  como **Bono** en el panel de 1girox, no como Carga). Rollover 0 = regalo directo
  (v1.10: disponible al instante, no pisa nada). Con rollover > 0 el bono PISA a un bono
  activo → **#355 (réplica #237 de CARGASGIROXactivo): `creditGift` UNIFICA** — otorga UN bono por
  `bonus_locked + regalo` con el rollover vigente y la MISMA reference (`result.mergedOld` / `mergedTotal` /
  `giftAmount`). ⚠️ El monto del regalo en la contabilidad local es SIEMPRE el pedido, nunca `mergedTotal`.
  Solo cae a **depósito con `multiplier`** (figura como Carga) si hay un bono cumplido sin reclamar, el total
  pasa el máximo de bono, la plataforma lo rechaza o el feat no está; modo elegible en la card de Rollover
  GLOBAL (`Config['bonusRolloverGlobal'].fallback` = `merge` | `deposit` | `bonus0`). Si el saldo de la
  respuesta sube de más, la unificación SE APAGA sola (log `[gift-merge]` + nota interna; acá no hay Telegram).
  Todo regalo nuevo guarda `..._giftMeta(result)` (o `..._giftMetaFields(result)` dentro de su `metadata`) en
  su Transaction — alimenta las tarjetas del cierre — y manda a 1girox una `description` que empieza con el
  TIPO en mayúsculas (`REEMBOLSO …` / `REGALO — …` / `BONO …` / `COMISIÓN …` / `DEVOLUCIÓN …`, #357) sin
  tocar la descripción de la Transaction local. Test: `node scripts/test-gift-fallback.js`. Al cumplir el rollover el bono
  queda "a reclamar" → se auto-reclama al entrar al casino (`_autoClaimOnEntry`,
  throttle 15 min) y tras cada depósito con bonus. NO volver a usar `depositToUser`
  para regalos. **Rollover GLOBAL (#278):** `Config['bonusRolloverGlobal']` (default ON
  x3, panel → Configuración) pisa el rollover de TODOS los bonos vía
  `girox.setRolloverResolver` (creditGift / creditUserBalance+multiplier /
  bonus_multiplier del depósito). Un flujo que NO sea bono (comisión, devolución) tiene
  que pasar `ignoreGlobalRollover:true`. Si 1girox no permite el x elegido se usa el
  permitido siguiente hacia arriba.
- **Alta pública = nunca vincular (#368, réplica #279c de BUFFALOGIROX):** un alta pública (`/api/auth/register`, `/api/landing/signup`,
  `register-quick`) que recibe `alreadyExists` de 1girox RECHAZA antes de crear nada: no prueba la clave del jugador, vincularlo era robarle
  la cuenta y el saldo. Solo el login (valida la clave en 1girox) o el staff vinculan. Todo alta pública nueva hace lo mismo. Test: `node scripts/test-signup-no-link.js`.
- **Roles:** `user`, `admin` (todo), `depositor` (solo cargas), `withdrawer` (solo
  retiros), `publisher_admin` (solo crea usuarios de su publicista — lockdown via
  `PUBLISHER_ADMIN_ALLOWED_PATHS`).
- **Auth:** JWT por header Authorization O por cookie httpOnly `admin_api_session`
  (el panel admin usa cookie).
- **Referidos (#307 + #317):** comisión = % × netwin del referido; el % de CADA referidor
  sale de `referralTierService.resolveReferralRate(user)` (override > NIVELES por referidos
  activos, `Config['referralMilestones']` > % plano `/sys_referidos_pct`). Nunca usar
  `getReferralRateForUser` para pagar o mostrar. NADA de premios en plata por cantidad de
  referidos (estafable). El netwin del tablero sale de la MISMA función con la que se paga
  (`referralCalculationService.getReferredNetwinForRange`). Pago automático el día 1 (cron
  `_runMonthlyReferralPayout`). No reintroducir la tasa encadenada del 7%.
- **Mensajes automáticos al usuario** son editables desde la sección COMANDOS
  (comandos `/sys_*`). Usar el helper `renderSystemCommand(name, fallback, vars)` para
  cualquier mensaje automático nuevo.
- **Transaction** (cargas/retiros) es permanente (sin TTL). **Message** tiene TTL de 3
  días. La analítica de clientes se basa en Transaction.
- **Montos en PESOS.** ⚠️ Ojo si mirás código o docs viejos: JUGAYGANA trabajaba en
  centavos y todo se multiplicaba ×100. **1girox NO** — se manda el monto tal cual, con
  decimales si hace falta. Multiplicar por 100 sería cargar 100 veces de más.
- **Partner API v1.15 (2026-09-04):** `/session` va con `embed:true` (el casino oculta
  sus controles de sesión en el iframe — NO sacarlo, es el fix del usuario cruzado) y
  devuelve `logout_url`. Todo depósito SIN bono nuestro lleva `no_bonus:true` para que
  1girox no aplique sus campañas automáticas por herencia. `/stats` trae
  `bonus.granted/still_locked` (bono OTORGADO en el rango, #274): la base de reembolsos
  es `netwin − granted` (cashback: máximo con la suma local de regalos). Manual: pedir
  `Partner-API-Manual_v_1.15.pdf` al owner (no está en el repo; el bloque `bonus` está
  en la sección 2.10 del manual actualizado que mandó soporte el 2026-09-10).
- **No hay NINGUNA sesión que renovar.** Auth por `X-Api-Key` fija en todo, incluido
  el netwin. Se fueron `ensureSession`, el mutex de login, `isHtmlBlocked` y el Bearer
  del panel (con `giroxReportsService`, eliminado el 2026-07-31).
- **Lotes con regalo (#311):** el % de un lote automático usa `_loteBonusAmount` (tope
  del bono de 1ª carga a cualquier %), NO `computeAutoBonus` (que solo topea el 100%).
  Bono canjeado por código vence a `useHours` (24 h) del canje.
- **Bono general de carga (#359, réplica #267/#268/#270 de BUFFALOGIROX):** `Config['generalDepositBonus']` (COMANDOS, apagado por
  defecto, fecha de fin obligatoria, se apaga solo). `_generalBonusFor(user, monto, competing)` decide sin reservar nada: VA EL MAYOR
  contra el bono que la carga ya llevaba (cajero, o el automático reservado — ruleta / 1ª carga / historia / lote — o un lote vigente);
  si gana, el llamador REVIERTE las reservas — **salvo la de 1ª carga, que se RETIENE** y solo se revierte si la carga falla (#359b:
  revertirla reabre la ruleta de bienvenida = segundo regalo). Un flujo de carga nuevo tiene que repetir eso (y respetar el recorte a
  `fixed_min/fixed_max`, el saldo máximo y el rollover propio con `ignoreGlobalRollover`). En la carga automática un `duplicate` con
  bono distinto al calculado no liquida nada (`_hgDupUnsure`). Detalle en `docs/ARCHITECTURE.md` "Bono general de carga".
  Test: `node scripts/test-general-bonus.js`.
- **Sorteos (#360, réplica #271–#271d de BUFFALOGIROX):** interruptor `featureFlags.sorteos` (apagado de fábrica) + `Config['sorteos'].enabled`
  (también apagado). Todo el server vive en UN bloque (`// ===== #271 SORTEOS` … `// ===== fin #271 SORTEOS =====`; las marcas `#271` son
  de BUFFALOGIROX y se conservan: `scripts/test-sorteos-server.js` corta el bloque por ahí): ruta/cron nuevo de sorteos va ADENTRO y respeta
  `_sorteoGate` / `_sorteosOn()`. Premios en plata SOLO por `POST /api/admin/sorteos/:key/pay` → `girox.creditGift` con la reference fija
  `sorteosRules.prizeRef` (`vip-srt-…`), `rolloverX: cfg.payout.rolloverX` + `ignoreGlobalRollover:true` y pago en pasos (`credited` →
  Transaction `srt-<ref>` → `paid` condicional; un reintento con `credited` NO vuelve a llamar a 1girox). `Config['sorteodraws']` se escribe
  POR CAMPO con escrituras condicionales, nunca el objeto entero; no hay "adelantar" (tiempos en `sorteos.js`: `commitBlock` / `revealBlock`).
  Sin equipos acá: marca fija `SORTEO_BRAND`, Comunidad `/go/comunidad`, admin general = rol `admin`. **El cliente vive dentro del casino
  (#360b):** todo lo que el sorteo muestre va por encima de `#casinoOverlay` (ventana en z-index 2147483000, avisos en `#srtMsg`, nunca
  `showToast`) y las entradas visibles son las tarjetas del asistente del casino y del hub PREMIOS (`VIP.sorteos.paint()`). Los sorteos NO se enganchan en las
  cargas (no tocan ruleta de bienvenida, 1ª carga ni bono general). Detalle y diferencias con el origen en `docs/ARCHITECTURE.md` §10.4.
  Tests: `node scripts/test-sorteos-{rules,server,front}.js`.
- **Bonos automáticos APAGADOS por flags** (owner 2026-06-24): `INACTIVIDAD_DISABLED`
  y `BONUS_STRATEGY_DISABLED` (server.js) + `CHARGE_BONUSES_DISABLED`
  (notificationRulesService) + bonos de encuesta con `bDays=[]`. Tope 30% en TODO lo
  automático (cap de lectura en `_getActivePromoBonus` incluido).
- **Multi-instancia (AWS EB):** los crons son `setInterval` en CADA instancia; su
  idempotencia depende de índices únicos (EncuestaFire.slotKey, InactividadFire.fireKey,
  HgcashCharge.chargeKey, DailyRouletteSpin userId+dateKey). No quitar esos índices.
- **Front frágil:** cientos de `onclick` inline dependen de funciones en `window.*`
  (no renombrar exports sin actualizar el HTML/strings). Tabla de usuarios del panel
  acoplada a `USERS_LIST_FIELDS` del backend (columna nueva ⇒ sumar campo al select).
  Detalle completo de trampas en `docs/ARCHITECTURE.md` §7.

- **Lotes y Cronograma (#327):** el POST `/api/admin/notif-batches` es un wrapper de
  `_createNotifBatchFromBody(body, user)`; cualquier validación/efecto nuevo del lote va en esa
  función (así lo heredan las campañas programadas). Las rutas del cronograma son
  `/api/admin/cronograma*` porque `/api/admin/campaigns` YA es de publicistas: no reusar ese path.
  El compositor push (`/api/notifications/send-batch`) es un wrapper de `sendBatchPush` en
  `notificationRoutes.js` (misma regla: lo nuevo del envío va en la función).

- **Funciones replicadas de PICA ROJA (#337+):** TODAS detrás de `featureFlags.isOn(x)` (`Config['features']`,
  COMANDOS → "🧩 Funciones", default OFF). Una ruta/cron nuevo de esas funciones consulta su flag (404 `FEATURE_OFF`
  / no-op). `legacyNotifs` apaga el sistema automático anterior (reglas, encuesta, estrategia programada); lo
  manual no depende de él. Registro: `Config['registrationMode']` `open` (default) | `invite`
  (`_inviteOnlyBlocks` en register + OTP). `GET /api/config/access` es público y la PWA lo pide al arrancar.
  **Historias (#339):** el bono "+X% en tu próxima carga" se aplica en la carga con `claimStoryBonusPercent` /
  `revertStoryBonus` / `settleStoryBonus` (prioridad ruleta > 1ª carga > historia > lote); un flujo de carga nuevo
  tiene que repetir esa cadena. El SW honra `data.url` de las pushes (`vip-open`).
  **Centro de avisos / piloto (#340):** toda push automática nueva lleva `data.kind` ('promo' | 'personal'; sin kind =
  del sistema) para respetar `User.notifPrefs`; un lote que arme un motor pasa por `_createNotifBatchFromBody` con
  `dailyCap:1` + `monthlyCap` (el wrapper de audiencia los aplica). Crons nuevos multi-instancia: `_cronClaim(name, ttl)`.

## Flujo de trabajo del asistente

1. Leer `WORKLOG.md` al iniciar.
2. Hacer el cambio. Validar sintaxis (`node --check` en archivos tocados) **y, si se tocó
   `server.js`, correr `node scripts/check-tdz.js`** (detecta usos de nivel superior antes de
   su `require` y rutas antes de `const authMiddleware`: `node --check` NO los ve y tumban el
   server al arrancar). No hay node_modules local, así que no se puede correr el server.
3. **Docs, SIEMPRE y SIN que el owner lo pida** (lo pidió explícito el 2026-09-30:
   "que no tenga que decirte qué actualizar"). En el MISMO commit del cambio:
   - `WORKLOG.md`: entrada nueva arriba (numerada, bajo "Sesión AAAA-MM-DD") + la fecha
     de "Última actualización" del encabezado.
   - `docs/ARCHITECTURE.md`: si el cambio toca un flujo, modelo, endpoint, cron,
     reference `vip-*`, env o trampa → actualizar la sección correspondiente Y corregir
     lo que el cambio deje viejo (buscar con grep el nombre de la feature en todo el
     doc, no sólo agregar). Actualizar su "Última actualización".
   - `CLAUDE.md`: sólo si cambia el contexto de arranque (gotchas de primer nivel,
     estructura, reglas).
   - Si al leer algo notás que un doc quedó desactualizado aunque no sea por tu
     cambio, corregilo igual.
4. Commitear y pushear a `main` (código + docs juntos). En Tails lo no pusheado se
   pierde al reiniciar.

## Reglas permanentes del owner (valen en TODOS sus repos)

- **Todo lo de BANCO / CBU se activa desde 🏛️ Bancos — Configuración (owner, 2026-12-15):** "quiero que todo lo que sea BANCO, CBU,
  etc. se active desde BANCOS CONFIGURACION así está todo separado correctamente". Una llave o tarjeta nueva de banco / CBU va en esa
  sección, nunca en COMANDOS (llaves: sumar a `featureFlags.BANK_KEYS`, bloque "🔌 Funciones de banco"). Hoy: CBU por DNI (#362) y el registro compartido entre apps (#369).
- **CBU por DNI (owner, 2026-12-06):** el DNI del cliente se guarda SIEMPRE como DNI (nunca CUIT/CUIL) y solo del documento de QUIEN
  ENVÍA (nunca del titular / banco que recibe); ante la duda no se guarda nada. El comprobante es fuente válida y activa el CBU especial
  por sí solo ("no va a pasar nunca q fingan un dni falso"). Sin DNI conocido ⇒ el CBU de todos. No cambiarlo sin que el owner lo pida. Y nunca
  se le anota a un cliente el documento de una cuenta NUESTRA ni el de un tercero por un vínculo hecho a mano ("que no sea un descontrol").
- **Sorteos — quién ve y quién toca (owner, 2026-12-05):** la sección Sorteos del panel la pueden VER todos los roles del panel; configurar y acreditar premios, solo el admin general (sea o no el owner). No restringir la lectura ni abrir la escritura sin que lo pida.
- **Reenvío de webhooks de hgcash (owner, 2026-12-05):** el destino por defecto del reenvío (a otra app) es INTENCIONAL: sirve para usar la misma cuenta hgcash en dos apps. No quitarlo ni cambiarlo sin que el owner lo pida.

- **Bono general de carga: el % lo elige el owner (owner, 2026-12-04):** el bono general NO lleva el tope de 30% de los bonos
  automáticos ni ningún otro tope de % fuera del rango del panel (1–200%): se configura el bono que el owner quiera. Y va en TODA carga
  manual (también correcciones/devoluciones hechas desde el modal de carga): NO agregar un tilde "sin bono general". No cambiar ninguna
  de las dos cosas sin que el owner lo pida.
- **AUDITAR ANTES DE REPLICAR (owner, 2026-11-25):** cuando un cambio se va a replicar a los demás repos con subagentes,
  ANTES se lanza un subagente auditor independiente que revise errores al detalle y en profundidad sobre lo implementado en el
  repo de origen (se le da el diff y el código, no la conclusión). Recién con sus hallazgos corregidos se replica — y conviene
  hacerlo también antes de decirle al owner que despliegue. Motivo: un subagente que replicaba encontró un error ya desplegado
  (una `function` nueva con el mismo nombre que otra existente, que la pisaba por hoisting). Chequeo mínimo propio antes de cerrar
  un cambio en `server.js`: buscar declaraciones `function` duplicadas
  (`grep -oE '^(async )?function [A-Za-z0-9_$]+' server.js | awk '{print $NF}' | sort | uniq -d` tiene que salir vacío);
  ni `node --check` ni los tests lo avisan.
- **El "reembolso en vivo" (cashback acumulativo) NO se usa (owner, 2026-11-25):** está apagado en todas las apps y no se va a
  usar. No plantear riesgos, pendientes ni trabajo sobre ese flujo salvo que el owner lo pida.
- **NADA SOLO EN LA MEMORIA LOCAL (owner, 2026-11-25):** el owner trabaja en Tails y al reiniciar se borra todo lo local,
  incluida la memoria del asistente (`~/.claude/...`). Toda regla, preferencia o dato que el owner pida recordar se escribe
  en ESTE archivo (sección "Reglas permanentes del owner"), se commitea y se pushea en el momento — y si vale para todas sus
  apps, en el `CLAUDE.md` de TODOS sus repos. La memoria local sirve, a lo sumo, de copia dentro de la misma sesión.
