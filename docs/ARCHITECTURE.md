# ARCHITECTURE — Cómo funciona VIPCARGASANTINO

> Mapa arquitectónico para entender el repo y modificarlo sin romper nada.
> **No reemplaza leer el código** del área puntual que vayas a tocar — el código es la
> verdad y este doc puede quedar viejo. Si encontrás algo desactualizado acá, corregilo
> (regla permanente en CLAUDE.md: este doc se actualiza junto con WORKLOG.md).
>
> Última actualización: **2026-12-16** — **🔗 Registro compartido de transferencias entre apps, apagado de fábrica (#369, réplica #251; §13)** · antes: **2026-12-15** — **🪪 CBU por DNI: hasta 3 cuentas especiales con tope diario / mensual y rotación (#363, réplica #244; §12)** · antes: **2026-12-06** — **🪪 CBU por DNI: CBU especial para un rango de DNI, apagado de fábrica (#361, réplica #242 de AUTOREEMBOLSOSjygactivo; §12)** · antes: **2026-12-04** — **sorteos por encima del casino + multicuenta por banco en hgcash (#360b, §10.4)** · **SORTEOS (mensual + Gran Sorteo, sorteo verificable, premios en plata con reference fija;
> interruptor `featureFlags.sorteos` APAGADO de fábrica) (#360, réplica #271–#271d de BUFFALOGIROX; §10.4)** · antes: **bono general de carga: un % en TODAS las cargas hasta una fecha, "va el mayor" contra los
> otros bonos automáticos (#359, réplica #267/#268/#270 de BUFFALOGIROX; sección "Bono general de carga")** · antes: **2026-11-25** — **de qué CUENTA salen los retiros: en uso / fija / la de más saldo, saldos por cuenta y
> "🏦 Elegir cuenta" (#358, réplica #223 de AUTOREEMBOLSOSjygactivo; §11.4b)** · antes: **regalo a un jugador con bono activo → se UNIFICA con el bono anterior, tarjetas del cierre
> en Transacciones y descripción detallada de toda acreditación hacia 1girox (#354–#357, réplica #236–#239 de CARGASGIROXactivo; §4.5)**.
> Antes: **2026-11-22** — **candado anti pago doble entre cuentas/bancos, código COELSA del comprobante, alerta de pagos
> salientes hechos por fuera de la app, comprobante de los pagos por Finpro y retiro "VERIFICANDO" (#351–#353, réplica #219–#221 de
> AUTOREEMBOLSOSjygactivo; ver el final de §11)**. Antes: **2026-11-04** — **sección propia "🏛️ Bancos — Configuración" en el panel (#348, réplica #224 de CARGASGIROXactivo: todo lo de bancos salió de COMANDOS; mismos ids/endpoints)** y **hasta 3 CUENTAS hgcash con cuenta ACTIVA rotable (#347, réplica #223/#223b de
> CARGASGIROXactivo; ver "Cuentas hgcash múltiples" en la auto-carga del banco)**. Antes: **2026-10-29** — **PÁGINA DEL CASINO desde COMANDOS (#346)**: `/sys_casino_url` re-apunta el
> dominio del link de SSO y suma ese dominio al `frame-src` del CSP (§4.9, §9).
> Antes: **2026-10-27** — widget del casino adaptado a cada celular (alto/ancho
> por dispositivo, agarre con texto + botón ⤢, ALIAS solo si está cargado, ✕ roja + "Cerrar y jugar";
> §6 PWA, WORKLOG #342–#345).
> Antes (2026-10-26): réplica de PICA ROJA: tanda 1 interruptores de funciones
> (`featureFlags`, §10), registro abierto / sólo con invitación, `GET /api/config/access` y sistema de
> notificaciones anterior apagado (#337); tanda 2 Alertas de estafa + Datos IA (#338, §10.1); tanda 3 Historias (#339, §10.2); tanda 4 Centro de avisos + piloto automático (#340, §10.3). Antes: 2026-10-19 — se eliminaron los docs de réplica/espec entre repos
> (`docs/replicas/`, `REPLICA-*.md`, `ESPEC-*.md`; #336). Antes: 2026-10-17 — card "¿Tenés un código de regalo?" en PREMIOS que
> abre el modal de canje por encima del casino (#332, §9 junto al #330). Ese mismo día: filtro
> "solo Argentina" de la landing movido a Vercel (`landing/vercel.json`, #331); el middleware de
> EB del #326 no cubría la landing real.
> Antes: 2026-10-13 — webhook hgcash: con secreto en el panel, el de SSM deja de valer (#323).
> Antes: 2026-10-07 — reenvío de avisos hgcash configurable desde el panel
> (#322, §5 AUTO-CARGA hgcash).
> Antes: 2026-10-06 — REFERIDOS 2.0 (#317, réplica #168-#175 del gemelo):
> niveles de % por referidos activos, tablero en vivo, actividad/ranking del admin (§2, §4.6,
> §5, §8, §9). Antes ese mismo día: status de reembolsos devuelve `alreadyPaid`
> (plata cobrada en diarios/semanales, #316, §5).
> Antes: 2026-10-02 — desvío de altas nuevas a otra campaña
> (`Campaign.newSignupsTo`, #315: §2 Campaign, §5 publisher_admin).
> Antes: 2026-09-30 — limpieza de partes stale: regalos como BONO
> (#266, §4.5/§5/§9), referidos 3% (#307, §4.6/§5), reembolso diario de vuelta (#297,
> §4.1/§8), crons nuevos (§7), `giroxReportsService` fuera de §9.
> Antes: 2026-08-03 — niveles VIP por apostado acumulado (réplica de
> Stake): §2 (VipWagerMonth + campos User), §4.4 (references vip-lvl/vip-rake), §4.6
> reescrita (el scraping del panel se ELIMINÓ en la v1.9 — ahora stats por username con
> la Partner API), §4.8 (envs VIP_*, se fueron las GIROX_ADMIN_*), §5 (flujo VIP +
> reembolsos corregido), §7 (crons VIP).
> Antes: 2026-07-31 — migración JUGAYGANA → 1girox (§4, flujos de plata de §5, trampas).
> Lectura integral previa: 2026-07-09 (server.js completo, 28 modelos, servicios, PWA y
> panel). Los números de línea derivan con cada cambio — usalos como referencia
> aproximada y confirmá con grep.

Índice:
1. Visión general del negocio
2. Modelos de datos y relaciones
3. Ciclo de request / autenticación / roles
4. Integración 1girox (Partner API + panel de reportes)
5. Flujos principales (paso a paso)
6. Front-end: PWA cliente y panel admin
7. Motores automáticos / crons
8. Convenciones importantes
9. Trampas / "no rompas esto"

---

## 1. Visión general del negocio

Sala de juegos para Argentina que es un **wrapper sobre 1girox** (plataforma de juego
externa; Partner API REST/JSON, panel de administración `admin.1girox.com`, web del
jugador `1girox.com`). Hasta el 2026-07-31 la plataforma era **JUGAYGANA**
(`admin.agentesadmin.bet` / `jugaygana44.bet`) — ver §4 para la migración.
El sistema VIPCARGAS:
- Capta jugadores (pauta/publicistas/referidos/orgánico) y los crea en 1girox por API.
- Gestiona **cargas** (manuales por agente, o AUTOMÁTICAS vía banco hgcash + IA de
  comprobantes) y **retiros** (self-service con confirmación de agente y pago
  automático por hgcash).
- Da **reembolsos** sobre la pérdida real/NETWIN (diario/semanal/mensual — el diario
  volvió el 2026-09-24, #297), **ruleta
  diaria**, **fueguito** (racha), **bono instalación $5.000**, **referidos** (3% del
  netwin del referido al referidor — comando `/sys_referidos_pct`; pago automático el
  1 de cada mes, #307) y **campañas/publicistas** con
  sub-atribución por influencer.
- El "saldo real" del jugador vive en 1girox; VIPCARGAS guarda atribución, bonos,
  reclamos y el registro permanente de transacciones.
- Al casino se entra por **login único (SSO)**: el botón CASINO pide un link de acceso
  de un solo uso — el cliente ya no tipea usuario ni contraseña de la plataforma.
  Desde #265 (Partner API v1.15) la sesión se pide con `embed:true` (el casino oculta
  sus controles de sesión en el iframe → el usuario de la PWA y el del juego nunca se
  cruzan) y la API devuelve `logout_url` (fallback env `GIROX_PLAY_LOGOUT_URL`).
  Todo depósito sin bono nuestro lleva `no_bonus:true` (1girox no aplica sus campañas
  automáticas por herencia).

UX del cliente: PWA (`public/`) con chat en vivo (Socket.IO) + push (FCM). Los
agentes operan desde `public/adminprivado2026/`. Deploy: AWS Elastic Beanstalk
(posible multi-instancia → Redis para socket.io adapter, rate-limits y locks).
Secrets desde AWS SSM cargados async en el bootstrap (final de server.js).

## 2. Modelos de datos y relaciones (`src/models/`)

Todos los modelos canónicos viven en `src/models/`. `config/database.js` los
re-exporta (NO los redefine, salvo **ExternalUser** y **UserActivity** que son
exclusivos suyos) y es el `connectDB` REAL que usa server.js (TTL de mensajes con
autorreparación de índice). `src/models/index.js` tiene OTRO connectDB con las
migraciones de índices de referidos — **NO se usa desde server.js** (solo exporta
modelos); sus migraciones corren únicamente si algo llamara a ese connectDB.

### Núcleo
- **User** — jugadores y staff. Claves: `id` (uuid string — casi todo el código usa
  `id`, NO `_id`), `username` + **`usernameLower`** (copia indexada para búsquedas
  case-insensitive; la mantiene un pre-save + backfill en cada arranque — ver
  `findUserByUsernameCI`), `password` (bcrypt vía pre-save), `role`, `phone` +
  **`phoneKey`** (clave normalizada para unicidad — quita país/0/9 AR), `phoneVerified`,
  `phoneVerificationPending` (bloquea SOLO retiros), `mustChangePassword` (bloquea casi
  todo vía authMiddleware), `tokenVersion` (revocación de sesiones), `isBlocked`/
  `blockReason`. **1girox:** `giroxUserId` (ID numérico del jugador — desde la v1.9 lo
  devuelve el propio `stats` y se persiste "gratis"; ya no bloquea nada, todo va por
  username), `giroxSyncStatus`
  (`pending|synced|linked|error|invalid_username|not_applicable`), `giroxSyncError`,
  `giroxPasswordSynced` (la clave local es bcrypt irrecuperable: los migrados se crearon
  con clave random y la real se replica en el próximo login). Campos `jugaygana*`
  (`jugayganaUserId/Username/SyncStatus/SyncError`) y `source:'jugaygana'` **se conservan
  intactos para poder revertir** — ya no se usan para operar. FCM: `fcmToken` legacy + `fcmTokens[]`
  (multi-dispositivo, `context:'standalone'` = PWA instalada). Atribución:
  `acquisitionCampaign/Source/Influencer/Utm`, `createdByEmployeeId`. Referidos:
  `referralCode`, `referredByUserId`. Meta: `metaFbc/metaFbp/landingUrl`.
  Anti-multicuenta: `registrationIp/UserAgent`. Panel: `tags[]`, `adminNotes`,
  `tagHistory`. **VIP:** `lifetimeWagered` (cache de la suma de VipWagerMonth, sólo se
  actualiza con `$max`), `vipLevel` (0 = sin nivel; NUNCA baja; se avanza recién
  DESPUÉS de acreditar el bono del nivel), `vipLevelUpdatedAt`. Otros:
  `installBonusClaimed`, `notificationPlan`, `notifMonthlyCounts`,
  `loginWithoutPassword`, `withdrawalAccount`, `pendingAccessCode`.
- **Transaction** — registro PERMANENTE (sin TTL). `type`: deposit|withdrawal|bonus|
  refund|transfer|referral_commission|fire_reward|rakeback|vip_levelup.
  `metadata.source` distingue regalos ('install_bonus','welcome_gift') y devoluciones
  ('payout_refund') que se EXCLUYEN de los reportes de carga real. **Fuente de toda la
  analítica.**
- **VipWagerMonth** — apostado de casino de un usuario en un mes calendario (ART).
  Base del acumulado VIP (`User.lifetimeWagered` = suma de estos buckets). Único por
  `userId+monthKey`; el motor SIEMPRE escribe con `$set` (nunca `$inc`) → recalcular
  es idempotente y multi-instancia-safe. `closed:true` = mes terminado y recalculado
  completo (no se vuelve a consultar a la plataforma).
- **Message** — chat. **TTL 3 días** (índice sobre `timestamp`, autorreparado en
  connectDB). `senderRole` define el lado; `adminOnly:true` = solo lo ven admins;
  `metadata.kind:'welcome'` = throttle de bienvenida.
- **ChatStatus** — estado de conversación (open/closed/payments/comunidad + category
  cargas/pagos). Se crea recién con ACTIVIDAD del usuario (welcome o primer mensaje),
  no al crear la cuenta. Lleva el reloj SLA (`pendingSince/Preview/Type`).
- **ChatDelay** — snapshot permanente de demoras de atención que superaron el umbral
  (sobrevive al TTL de Message). Umbrales: cargas 2min / pagos 30min (configurables).

### Plata / banco automático (hgcash + Finpro)
- **BankMovement** — cada movimiento que hgcash (o Finpro, `provider:'finpro'`, #349 — ver §11) notifica por webhook. `matchStatus`:
  pending→claiming→shadow_matched|auto_charged|manual_charged|needs_review|duplicate|
  error|ignored. Dedupe por `movementId` único.
- **Comprobante** — cada imagen que la IA (Claude vision) clasificó como comprobante.
  `dedupeKey` (N° operación normalizado, descartando CBU/CUIT) + `imageHash` (SHA-256)
  para detectar reutilización. `bankMatchStatus` para la auto-carga. `originHolderKey`
  (#279): titular de origen normalizado para cruzar multicuenta por comprobante
  (`_findHolderConflict`: al verificar, en la auto-carga y en el fraud-check).
- **HgcashCharge** — candado de idempotencia de la carga automática: índice único por
  `chargeKey` (coelsaCode) — la MISMA transferencia se acredita UNA sola vez entre
  instancias. Si la carga falla en 1girox, el registro se BORRA para permitir retry
  (el retry manda la misma `reference`, así que no puede duplicar del otro lado).
- **PendingPayout** — retiro self-service pendiente de que un agente confirme.
  `deductAtPay:true` (flujo actual) = las fichas se descuentan AL CONFIRMAR, no al
  solicitar. `debitConfirmed` = verificación anti-retiro-fantasma (el saldo tiene que
  haber bajado de verdad). `status`: pending_review→paying→paid|failed|cancelled.

### Captación / marketing
- **Campaign** — publicista/pauta. `code` inmutable (va en la URL). **`giroxApiKey`**
  (`select:false`, texto plano, formato `pk_...`) = la cuenta del publicista en 1girox:
  una key sola reemplaza al par usuario+contraseña de sub-agente que había en JUGAYGANA
  (la jerarquía la define la key). **`hasGiroxKey`** es el espejo booleano SIN
  select:false para que el listado del panel muestre el badge sin traer el secreto —
  mantenerlo en sincronía en TODOS los caminos que escriben o limpian la key. Los campos
  `jugayganaUsername/jugayganaPassword` quedan para revertir. También `influencers[]`
  (lista fija para sub-atribución analítica).
  **`newSignupsTo` (#315):** código de otra campaña adonde van las altas NUEVAS que
  entran por ésta (landing, registro PWA, alta del publisher_admin) → se crean con la
  key del destino (otra cuenta de 1girox = venta separada) y `acquisitionCampaign`/
  `giroxOwnerCampaign` = destino. Un solo salto (`_resolveSignupCampaign`); los
  usuarios viejos no se tocan. El publicista no nota nada: `_expandSignupRedirects`
  suma el destino en su my-stats, "Mis usuarios" (badge con su código) y
  `/api/campaign-stats`. ⚠️ Para separar venta con una key de OTRA cuenta usar esto,
  NO el pool de keys: el pool es solo para keys de la MISMA cuenta (las rechaza si no
  ven a los jugadores) y "Probar la key" prueba la key GUARDADA, no la escrita.
  **⚠️ RUTEO POR DUEÑO (2026-08-05):** la key MASTER NO ve por Partner API a los
  jugadores creados bajo un sub-agente. `User.giroxOwnerCampaign` marca la campaña
  dueña (se setea en el alta del publisher_admin con key OK) y `giroxService` firma
  TODAS las operaciones de ese jugador con la key de esa campaña (keyResolver
  inyectado desde server.js, cache 60s; el batch de stats se agrupa por key).
  Consecuencia: las cargas a esos jugadores salen del SALDO del sub-agente en
  1girox — mantenerlos fondeados.
- **CampaignClick** (TTL 90 días), **InfluencerStory** (placement con costo; la
  atribución de registros es por VENTANA HORARIA calculada a demanda en
  publisherAnalyticsService).
- **Referral**: ReferralEvent (atribución, 1 por referido), ReferralCommission
  (cálculo por período `YYYY-MM`, con liquidación INCREMENTAL/delta —
  `settledOwnerRevenue`; `referralRate` = la tasa del NIVEL usada ese mes),
  ReferralPayout (pagos, soporta múltiples por período), **ReferralMilestoneClaim**
  (#317: solo historial de los premios en plata por hitos del gemelo — discontinuados,
  `POST /api/referrals/milestones/claim` → 410). Config: `referralMilestones` =
  `{enabled, minChargedARS, basePct, tiers:[{count,pct}]}` (niveles, default 3→1% /
  5→2% / 10→3%, activo = cargas reales acumuladas ≥ $3.000).

### Notificaciones / retención
- **NotificationRule** (+ Suggestion con approval-gate 48h, + NotificationHistory con
  tracking de ROI), **NotifTemplate** (tipos: invitacion|regalo|reembolso — bono_50/100
  ELIMINADOS), **ScheduledNotif** (once/daily/weekly, worker cada 60s), **PromoBonus**
  (bono de carga vigente ≤30%, 1 sola carga, cap de LECTURA a 30% en
  `_getActivePromoBonus` — los bonos de LOTE `sourceRuleCode:'lote'` están EXENTOS
  del cap y pueden ser de $ FIJO vía `montoFijoARS`; desde #263 pueden ser
  **AUTOMÁTICOS**: `autoApply:true` + `applyScope` 'first'|'all' + franja horaria
  `applyFromMin/applyToMin` (min. del día, hora AR) + `rolloverX` propio (null =
  `GIROX_BONUS_MULTIPLIER` global; va como `bonus_multiplier` del depósito vía
  `_bonusMultiplierFor`) + `usesCount/usesTotalBonus` —
  los consume `claimAutoPromoPercent` en `/api/admin/deposit` (sin bonus manual) y
  en la auto-carga hgcash, con reversión si la carga falla; prioridad ruleta
  bienvenida → diaria → 1ª carga → historia → lote; desde #359 el **bono general de carga** compite con el
  elegido y va el mayor — ver "Bono general de carga"), **BonusStrategyConfig** +
  **StrategyEnrollment** (estrategia por voto de encuesta — APAGADA),
  **EncuestaVote/EncuestaFire** (motor encuesta — bonos apagados),
  **InactividadFire** (motor inactivos — APAGADO).
- **NotifBatch** (2026-08-10) — LOTE de notificaciones con regalo enviado por un
  agente (roles admin|depositor; withdrawer solo lee el historial): audiencia
  (`audienceType`: 'list' usernames pegados / 'inactive' sin login ≥ N días con
  cupo opcional, los más recientes primero / **'segment'** (#263,
  `_resolveNotifBatchSegment`): base `nodeposit` ex-cargadores sin cargar ≥ N días |
  `nologin` | `deposited` cargaron en los últimos N días, + `minDeposits`,
  `minTotalArs`, `campaign` y cupo, stats por agregación de Transaction, etiqueta
  legible en `audienceLabel` / 'all' lote completo — tope de sanidad 20k) + regalo
  (`percent` en la carga, `fixed` $ o **`none` = solo aviso** (#264: sin bono, solo
  push+chat; el compositor "Redactar notificación" y "Difusión por etiqueta" quedaron
  ocultos en `#notifLegacyTools`, código intacto)) + `validHours` (1-168). **El % tiene
  `applyMode`** (#263): 'auto' (default del panel) = el sistema lo suma SOLO en la
  carga vía PromoBonus `autoApply` — `applyScope` 'first' (una carga) | 'all' (todas
  hasta vencer) y franja horaria opcional `applyFromMin/ToMin`; 'agent' = flujo
  viejo del cartel verde + "Marcar usado". El cartel del chat muestra los auto como
  "⚡ BONO AUTOMÁTICO" (informativo, botón cancelar). **El envío lo hace un MOTOR reanudable** (`_processNotifBatchQueue`,
  cron 45s + kick al crear): cada destinatario arranca `delivery:null` y se
  procesa con CLAIM ATÓMICO ($elemMatch delivery:null → 'sending' via
  findOneAndUpdate con proyección posicional) → deploy/reinicio a mitad de lote
  se retoma solo ('sending' colgado >10 min se recupera) y dos instancias EB
  nunca duplican a nadie. El PromoBonus del modo window también lo crea el
  motor (idempotente por promoBonusId). `sendDone:true` cuando no quedan
  pendientes.
  Modo **'code'**: el código (uppercase, exclusivo del lote, sin colisión con el
  código de bienvenida ni con otro lote activo) se canjea en la PWA por el MISMO
  endpoint `/api/community-code/claim` (los lotes se chequean PRIMERO vía
  `_tryClaimNotifBatchCode`; quien no está en el lote recibe "código no válido").
  Modo **'window'**: el bono se activa a todos al enviar. El bono es un
  **PromoBonus** con `expiresAt` del lote → cartel verde del chat + "Marcar usado"
  existentes — **EXCEPTO fichas (`fixed`)**, que SIEMPRE se acreditan
  automáticas como bono girox (por código: al canjear; por tiempo: al enviar,
  las acredita el motor) vía `_creditNotifBatchGift` (`creditUserBalance` con
  `multiplier=rolloverX` del lote validado contra `bonus.multipliers`;
  reference idempotente `vip-nbatch-{batchId}-{userId}`; auto-claim v1.7;
  Transaction `source:'notif_batch'`). **Candados anti-abuso** en toda
  acreditación: topes por usuario cruzando lotes (3 créditos/24h,
  $300k/7d — constantes `NOTIF_BATCH_USER_MAX_*`) → bloqueo + ALERTA URGENTE
  (log ERROR, nota admin-only, socket `security_alert` → toast rojo en el
  panel); guard bono-sobre-bono; fallos transitorios reintentan solos (el
  recipient queda 'sending' y vence a los 10 min); lo no acreditado queda en
  `recipients[].creditError`. **Código PÚBLICO** (`isPublic:true`,
  `audienceType:'public'`): sin destinatarios ni envío (se sube a Telegram/
  redes a mano) — CUALQUIER role:user canjea una vez (append atómico a
  recipients con cupo opcional `maxClaims` vía `$expr $size`), misma mecánica
  de regalo y topes. Envío: Message de chat + `sendPushIfOffline` por destinatario, EN
  SEGUNDO PLANO (la respuesta HTTP no espera); la entrega queda en
  `recipients[].delivery` ('socket'|'push'|'none'|'error') y el canal en
  `recipients[].channel` ('app'|'browser'|'none', misma clasificación que el badge
  del chat). Endpoints: `POST /api/admin/notif-batches` (+ `/preview`),
  `GET /api/admin/notif-batches` (+ `/:id` con estado del bono por usuario, leído
  del PromoBonus). Panel: cards "🎁 Lote con regalo" y "📤 Lotes enviados" en
  Notificaciones. El depósito con bonus marca el PromoBonus activo como usado
  automáticamente (ya existía), aplica también a los de lote. **#311:** el % del lote
  automático respeta el tope del bono de 1ª carga (`_loteBonusAmount`: tope×pct +
  excedente×min(pct, restPct); `_loteCapTxt` en notas/cartel/regalo); en modo código el
  PromoBonus vence a `canje + NotifBatch.useHours` (default 24 h); `GET /notif-batches`
  suma usados/activos/vencidos por lote y `/:id` devuelve `outcome` + `summary`; franja
  con minuto HASTA inclusive; código ajeno → "no es para tu cuenta".
- **DailyRouletteSpin** — 1 giro/día (índices únicos userId+dateKey y
  username+dateKey). Auto-crédito en 1girox; `credit_failed` → retry desde panel.
- **Datos 2.0** (2026-08-10, sin modelo nuevo): `GET /api/admin/datos2?days=7..90`
  — análisis por COHORTES: cada día ART es la camada de Users registrados ese
  día; por camada: % con 1+/2+/3+ cargas reales (type deposit sin
  payout_refund), $ depositado, $/nuevo y retención D1/3/7/14/30 (última carga
  ≥ x días post-registro; cohortes sin esa edad → null, el panel muestra "—")
  + breakdown por `acquisitionCampaign` (pauta) vs creados-por-agente vs
  orgánico. Sección "📊 Datos 2.0" del panel (`loadDatos2`, admin.js). Distinta
  de "Datos" (métricas del período) y de publisherAnalytics (por publicista).
- **Review** (1 por user, moderada), **OtpCode** (TTL 5 min, hash bcrypt, 3 intentos),
  **FbAdsWebhookQueue** (cola de reintentos al sistema externo fb-ads),
  **RefundClaim** (índice único userId+type+periodKey contra doble cobro),
  **FireStreak** (racha fueguito + premios pendientes), **Config** (key/value: cbu,
  hgcash, refundPercents, fireMilestones, flags de migración one-shot, etc.),
  **Command** (comandos `/...` y mensajes automáticos `/sys_*`, `isSystem:true`).

## 3. Ciclo de request / autenticación / roles

- `authMiddleware` (server.js ~L2497): JWT del header `Authorization: Bearer` o de la
  cookie httpOnly `admin_api_session` (el panel usa cookie). Valida firma HS256, busca
  el User por `id` con select mínimo (`AUTH_USER_FIELDS` — ⚠️ si un chequeo nuevo
  necesita otro campo, sumarlo ahí), chequea isActive/isBlocked/`tokenVersion`.
  publisher_admin: lockdown contra `PUBLISHER_ADMIN_ALLOWED_PATHS`. mustChangePassword:
  solo deja pasar `MUST_CHANGE_PASSWORD_ALLOWED_PATHS` (admins se auto-limpian).
- Middlewares de rol: `adminMiddleware` (admin/depositor/withdrawer/comunidad),
  `depositorMiddleware` (admin/depositor/comunidad), `withdrawerMiddleware`
  (admin/withdrawer), `publisherAdminMiddleware`. Acciones sensibles re-chequean
  `req.user.role === 'admin'` explícito (patrón obligatorio — ver #80).
- **`src/middlewares/auth.js` es OTRO sistema de auth** (access 15m + refresh 7d,
  blacklist EN MEMORIA no compartida entre instancias) usado SOLO por las rutas de
  referidos. Lazy getters de JWT_SECRET (SSM carga después del require).
- Secrets: `loadSecretsFromSSM()` en el bootstrap async → NUNCA leer secrets al
  require; leerlos en runtime.
- Cookies admin: `admin_session` (Path=/adminprivado2026) + `admin_api_session`
  (Path=/api), 8h **deslizantes** (#277: authMiddleware las reemite cuando quedan < 3 h;
  `/api/admin/me` siempre las reemite y el panel lo llama cada 30 min →
  `refreshAdminToken`), SameSite=Strict. `GET /api/admin/me` revalida la cookie contra
  DB y devuelve un token fresco para Socket.IO.
- Rate limiting: `generalLimiter` 300/min (keyed por cookie de sesión admin o IP; en
  memoria), `authLimiter` 10/min y `sensitiveLimiter` 10/15min (Redis compartido con
  fallback a memoria — `RedisBackedRateStore`), `smsIpLimiter`/`bulkSmsIpLimiter`/
  `registerIpLimiter` (Redis INCR+EXPIRE con fallback), `platformSessionLimiter`
  (SSO al casino: 20 cada 5 min **por userId, no por IP** — con el CGNAT de las
  telefónicas argentinas limitar por IP dejaría barrios enteros compartiendo cupo;
  además protege el presupuesto de 60 req/min de la Partner API).
- Socket.IO (~L7488): `authenticate` revalida contra DB (isActive/isBlocked/
  tokenVersion). Rooms: `admins`, `user_<id>`, `chat_<id>`. Maps `connectedUsers`/
  `connectedAdmins`. Entrega con ack-timeout 3s → fallback push FCM (socket fantasma).

## 4. Integración 1girox (Partner API + panel de reportes)

Migración hecha el **2026-07-31**. Los archivos de JUGAYGANA (`jugaygana.js`,
`jugaygana-movements.js`, `src/services/jugayganaService.js`,
`jugayganaPublisherSessions.js`, `referralRevenueService.js`,
`jugayganaUserLinkService.js`) **siguen en el repo pero NINGÚN código los importa** —
server.js los sacó de sus requires (~L428 hay una lápida explicando dónde vivían).
Quedan sólo para poder revertir; se borran más adelante. **No los uses para nada nuevo.**

### 4.1 Los módulos vivos

| Módulo | Usa | Para qué |
|---|---|---|
| `src/services/giroxService.js` | server.js (`girox.*`), migración | **Cliente ÚNICO de la Partner API.** Altas (`createPlatformUser`, `syncUserToPlatform`), consulta (`getUserInfoByName`, `getUserBalance(WithRetry)`), credenciales (`validateCredentials`, `changeUserPassword`), SSO (`createSession`, `embed:true`) y plata (`depositToUser` = cargas reales, `withdrawFromUser`, `creditGift` = TODO regalo como BONO `/bonus` con fallback a depósito+multiplier si hay bono activo/feat apagado — #266; `creditUserBalance` sin multiplier delega en `creditGift` x0). Auth por header `X-Api-Key`. Rate limit + reintentos propios. |
| `src/services/giroxUserLinkService.js` | reembolsos, referidos | `resolveGiroxUserId(userId, username)` — lee `User.giroxUserId` y, si falta, lo backfillea al vuelo (match EXACTO del nombre, doble verificación). (🪦 `giroxReportsService.js` — el que scrapeaba netwin del PANEL — se ELIMINÓ el 2026-07-31 con la v1.9: el netwin sale de `getPlayerStats` de la Partner API, ver §4.6.) |
| `src/services/giroxPublisherKeys.js` | publisher_admin create-user, panel | Alta de jugadores con la **API key de la campaña** (`Campaign.giroxApiKey`). `createUserAsPublisher`, `testKey`. `invalidateSession()` quedó como **no-op** (no hay sesiones que tirar). |
| `src/utils/periodRanges.js` | reembolsos, fueguito | Rangos hoy/semana pasada/mes pasado en hora Argentina. Eran funciones de `jugaygana.js`; son PURAS y se movieron acá para que el cliente viejo se pueda borrar. (La de "ayer" se eliminó el 2026-08-07 y VOLVIÓ con el reembolso diario, #297: `getYesterdayRangeArgentinaEpoch`.) **No tocar los strings de fecha: alimentan los `periodKey` de RefundClaim.** |
| `scripts/migrate-users-to-girox.js` | one-shot manual | Migración de la base de usuarios (ver §4.7). |

### 4.2 Qué DESAPARECIÓ (el doc viejo insistía con estas cosas)

- ❌ **Los ×100 de centavos.** 1girox trabaja en **PESOS** (admite 2 decimales).
  Multiplicar por 100 en cualquier lado sería cargar 100 veces de más.
- ❌ **Las 4 sesiones independientes / `ensureSession` / mutex de login / pool por
  publicista.** No hay login: la auth es un header `X-Api-Key` fijo. No hay token que
  venza ni sesión que invalidar → un cambio de key desde el panel tiene efecto
  inmediato en TODAS las instancias (con JUGAYGANA cada instancia de EB cacheaba su
  propio pool y sólo se invalidaba la que atendía el PUT: era un bug real).
- ❌ **El HTML de Cloudflare.** La Partner API responde JSON siempre (se pide con
  `Accept: application/json`). Ya no hace falta `isHtmlBlocked()` ni el tri-estado
  found/not_found/error de `lookupUserOrError`. **Ojo:** el PANEL de reportes SÍ está
  detrás de Cloudflare y su cliente conserva la detección de HTML.
- ❌ **`jugayganaUserId` como llave de las operaciones de plata.** Todo va por
  `username`. El ID numérico ahora sólo existe para los REPORTES (ver §4.6).

### 4.3 Rate limit — 60 req/min POR KEY ⚠️ y POR INSTANCIA

La Partner API permite **60 requests por minuto POR API KEY** (confirmado por
soporte de 1girox, 2026-08-15; prometieron subirlo a 180) y devuelve 429 al
pasarse. `giroxService` tiene un limitador local de ventana deslizante **por
key**: `GIROX_MAX_RPM` (default **55**) por cada key usada (master, consultas,
publicistas). Si hay que esperar más de 30s por un lugar en la ventana, falla
rápido con `rate_limited_local` en vez de colgar la request.

**Pool de keys de consultas (`GIROX_API_KEY_CONSULTAS`, opcional, 2026-08-15):**
una o VARIAS keys del MISMO agente que la master, separadas por coma. Si están,
las lecturas de stats (`getPlayerStats` / `getPlayersStatsBatch` → reembolsos,
VIP, referidos, datos) que irían por la master firman con la key del pool con
más lugar libre en el minuto (`_pickReadsKey`), y el tráfico de fondo no
compite con cargas/retiros/SSO. Sin la env, todo va por la master como
siempre. Las keys de PUBLICISTA no se reemplazan nunca (cada una es la única
que ve a sus jugadores).

Como la plataforma puede tener límites DISTINTOS por key (2026-08-15: subió a
180 solo algunas), cada entrada acepta sufijo **`:rpm`** con su techo local
POR INSTANCIA — ej. `pk_aaa:90,pk_bbb:30` (regla: límite de esa key ÷ N
instancias). Sin sufijo, usa `GIROX_MAX_RPM` (el techo de la master). Las keys
de PUBLICISTA tienen techo propio `GIROX_PUBLISHER_MAX_RPM` (default 30 =
60÷2 instancias) — no heredan el de la master, que desde 2026-08-15 corre en
180/min (GIROX_MAX_RPM=90). Un publicista puntual con más volumen puede tener
su override con `GIROX_PUBLISHER_KEY_RPM` (`pk_x:90,...`, 2026-08-16). La
radiografía del boot muestra todo:
`[girox] config: … keys consultas cargadas: 2 (techos 30, 30/min) ·
GIROX_MAX_RPM=90 · publicistas=30 (default)/min · cache jugador=8000ms`.

**Cache corto de saldo (2026-08-16):** `getUserInfoByName` (por donde pasan
TODAS las lecturas de saldo — `getUserBalance` la usa) tiene un cache por
username (`GIROX_PLAYER_CACHE_MS`, default 8s) + coalescing de llamadas en
vuelo. Sin esto, el poll de saldo de la PWA (cada 90s por usuario) + los guards
de bono + el status saturaban la key del publicista (30/min) — era la causa
raíz del lag. Solo cachea lecturas exitosas; se invalida en cada operación de
plata del usuario (deposit/withdraw/bonus/claim), así toda lectura post-cambio
es fresca. El DÉBITO real lo valida girox server-side; el cache es solo lectura.

⚠️ **El limitador local es POR PROCESO.** En AWS EB con N instancias el techo
real es N×GIROX_MAX_RPM por key, así que el 429 sigue siendo posible. Por eso
además se reintenta respetando el header `Retry-After`. Con 2 instancias,
`GIROX_MAX_RPM` = (límite por key)/2: **30** con el límite actual de 60, **90**
si lo suben a 180.

La misma cuota la comparte el script de migración: mientras corre, producción
sigue pidiendo saldos, cargas y retiros contra el mismo cupo de la master.

### 4.4 Idempotencia por `reference` — LA REGLA DE ORO

Cada operación de plata (deposit / withdraw / bonus) lleva una `reference` de hasta
**100 caracteres** que es su llave de idempotencia. Si se repite, 1girox NO vuelve a
mover plata: responde `duplicate:true` con los datos de la operación original.

**Regla de oro: ante timeout o error de red, reintentar SIEMPRE con la MISMA
reference.** Nunca generar una nueva para el mismo pago.

Una reference mal elegida rompe plata **en las dos direcciones**:
- Si **se repite entre operaciones distintas** → la segunda vuelve `duplicate:true` y
  el cliente **NO cobra** (parece exitosa: hay que mirar el flag).
- Si **cambia entre reintentos del mismo pago** → se paga **dos veces**.

Corolario: la reference tiene que salir de algo **estable y persistido** (un id de
Transaction generado ANTES de llamar, el periodKey del reembolso, el id del movimiento
bancario). `giroxService` genera una al vuelo si no se le pasa ninguna, pero **loguea
un warning**: eso cubre sólo los reintentos internos de esa llamada, no un reintento
del usuario o del agente.

Prefijos en uso hoy:

| Prefijo | Flujo | De dónde sale |
|---|---|---|
| `vip-dep-<txId>` | Carga manual del agente | uuid generado antes de llamar y reusado como `Transaction.id` |
| `vip-depbonus-<txId>` | Bonificación de esa misma carga | ídem (Transaction del bonus) |
| `vip-wd-<txId>` | Retiro manual del agente | ídem |
| `vip-sdep-<uuid>` | `POST /api/movements/deposit` (self-service) | uuid al vuelo |
| `vip-swd-<uuid>` | `POST /api/movements/withdraw` (self-service) | uuid al vuelo ⚠️ sin persistir: no protege contra un reintento del cliente |
| `vip-bonus-<txId>` | Bono manual desde el panel | uuid reusado como Transaction.id |
| `vip-rf-<periodKey>-<userId>` | Reembolsos | **derivada del PERÍODO, no del RefundClaim.id** (ver abajo) |
| `vip-hg-<coelsa\|movementId>` | Auto-carga hgcash | identificador del MOVIMIENTO bancario (el mismo `chargeKey` del candado) |
| `vip-roulette-<spinId>` | Premio de ruleta | id del DailyRouletteSpin |
| `vip-fire-<userId>-d<día>-<fecha>` | Premio de fueguito | userId + hito + día ART |
| `vip-install-<userId>` | Bono instalación $5.000 | userId (una sola vez en la vida) |
| `vip-payout-<payoutId>` | Débito al confirmar un retiro | PendingPayout.id |
| `vip-payoutref-<payoutId>` (+ `-chips-` / `-bonus-`) | Devolución de retiro rechazado | PendingPayout.id |
| `vip-refcom-<payoutId>` | Comisión de referidos | ReferralPayout.id (uuid persistido en Mongo ANTES de llamar; si un intento anterior quedó pending/failed se REUSA el documento ⇒ misma reference) |
| `vip-lvl-<userId>-<idx>` | Bono por alcanzar un nivel VIP | userId + índice del nivel (cada nivel se paga UNA vez en la vida; por eso NO se pueden reordenar los idx de vipLevels.js) |
| `vip-rake-<fromDateStr>-<userId>` | Rakeback semanal VIP | lunes de la semana reclamada + userId (derivada del PERÍODO, igual que los reembolsos y por el mismo motivo) |
| `vip-welcome-<userId>` | Bono sorpresa del código de bienvenida (tipo cash) | userId (uno por cuenta para siempre, como el de instalación) |
| `vip-srt-<sorteo>-<período>-<x\|mAAAA-MM-DD>-<userId>` | Premio en plata de un sorteo (SORTEO EXTRA `x` / quincenal `m<fecha>`) — #360 | `sorteosRules.prizeRef`: sorteo + período + tipo + cliente (un premio = una reference para siempre; la Transaction local lleva id `srt-<ref>`) |

⚠️ **Por qué la del reembolso sale del período y no del id del claim** (`_refundReference`,
server.js ~L6086): si la acreditación falla, el handler BORRA el RefundClaim para que el
usuario pueda reintentar, y el reintento genera un id nuevo. Con una reference derivada
de ese id, un fallo FALSO (se acreditó pero se perdió la respuesta por timeout) pagaría
DOS VECES. Derivándola del `periodKey` (que ya es único por usuario+tipo+período), el
reintento manda la misma reference y la plataforma responde `duplicate:true`.

### 4.5 Rollover y bonos ACTIVOS en la plataforma

1girox tiene el feature "Rollover y Bonos" **activo**. Consecuencias:

- **Los retiros se validan contra `wagering.available`, NO contra `balance`.** El
  jugador puede tener saldo que todavía no puede retirar (objetivo de apuestas
  pendiente). `getUserBalance` devuelve `balance`, `available`, `locked`, `bonusLocked`.
  Validar contra `balance` ⇒ la plataforma rechaza con `rollover_locked` y queda un
  retiro colgado en el panel. El confirm de payouts (~L12898) ya usa `available`.
- **Bonos "a reclamar" (Partner API v1.7).** Un bono otorgado por
  `POST /players/{username}/bonus` **ya no se libera solo** — ni con `multiplier: 0`.
  Queda BLOQUEADO hasta que el jugador entre al casino y lo RECLAME (aparece en
  `wagering.claimable`, es el "regalito" del header).
- **Regalos = BONO de 1girox (#266, 2026-09-07) — reemplaza el "depósito libre".**
  Ruleta (bienvenida/diaria), reembolsos, cashback, fueguito, rakeback, nivel VIP y
  comisiones de referidos van por **`girox.creditGift()`** → `POST /players/{u}/bonus`
  con el rollover del flujo (figuran como **Bono** en el panel de 1girox, no como
  Carga). `creditUserBalance` sin multiplier delega en `creditGift` con rollover 0.
  - Rollover 0 = bono directo (v1.10: disponible al instante, no pisa nada).
  - Rollover > 0 PISA a un bono activo. **Jugador con bono activo (> $50) = UNIFICAR (#355, default; réplica #237 de
    CARGASGIROXactivo):** `creditGift` otorga `/bonus` por `bonus_locked + regalo` con el rollover vigente y la MISMA reference
    (1girox cancela el resto del viejo: el jugador gana solo el regalo y todo queda bajo rollover). Devuelve `mergedOld`,
    `mergedTotal`, `giftAmount`; el caller registra SOLO el regalo y agrega `metadata.mergedBonus` (`_giftMeta` /
    `_giftMetaFields` en server.js). Un mensaje al cliente con el objetivo de apuesta usa `mergedTotal || monto` y
    `result.rolloverApplied`. **Control de plata:** con el saldo de la respuesta, si subió bastante más que el regalo
    (`> regalo + max(100, 50% del viejo)`) → `setGiftMergeAnomalyHook`: server.js pasa `fallback` a `'deposit'`, guarda
    `mergeOffAt/mergeOffWhy`, loguea `[gift-merge]` y deja una nota interna en el chat del jugador (sin Telegram acá).
  - **No se unifica → depósito con `multiplier` (figura como Carga):** bono cumplido sin reclamar (`claimable_total > 0`),
    total sobre `fixed_max`, monto fuera de `fixed_min/max`, multiplier no permitido, feat apagado o rechazo definitivo de
    `/bonus` (422 / feature_disabled / out_of_range). Ese depósito viaja con la descripción
    `BONO (contar como BONO, NO como carga): … — sale como depósito por una limitación de la API de 1girox` (#356) y el
    resultado trae `via/creditedAs:'deposit'` + `fallbackReason` → la Transaction queda con `metadata.creditedAs:'deposit'`.
    Errores de red → se devuelve el fallo tal cual; el caller reintenta con la MISMA reference.
  - **Modo (#354):** `Config['bonusRolloverGlobal'].fallback` = `'merge'` (default) | `'deposit'` (lo de antes: depósito con
    rollover) | `'bonus0'` (bono sin rollover; si 1girox tampoco lo acepta, depósito libre). Radios en la card "Rollover
    GLOBAL de bonos"; resolver `girox.setGiftFallbackResolver`. Solo aplica a `creditGift` (regalos); un `multiplier`
    EXPLÍCITO en `creditUserBalance` (bono manual, lotes, código de bienvenida) sigue yendo a `/bonus` directo por el monto pedido.
  - **Para el cierre (#354/#355):** `GET /api/admin/transactions` devuelve `summary.giftsAsDeposit(+Count)` (regalos que
    1girox anotó como Carga: restarlos de las cargas de 1girox) y `summary.mergedBonus(+Count)` (bonos anteriores
    re-emitidos al unificar: en 1girox el Bono figura por viejo + regalo y hay una "Cancelación de bono" por el viejo).
  - **Descripción hacia 1girox (#357):** toda acreditación manda un texto que empieza con el TIPO en mayúsculas
    (`REEMBOLSO diario/semanal/mensual`, `REEMBOLSO EN VIVO`, `REGALO — Rakeback / Fueguito / ruleta / lote`,
    `BONO manual / BONO — código de bienvenida / nivel VIP`, `COMISIÓN de referidos`, `DEVOLUCIÓN de retiro rechazado`).
    La descripción de la Transaction local y lo que lee el cliente NO cambian.
  - Al cumplir el rollover el bono queda "a reclamar" → `_autoClaimOnEntry` en
    `/api/platform/session` (throttle 15 min) y tras cada depósito con bonus.
  - **NO volver a usar `depositToUser` para regalos.** Las cargas reales siguen por
    `depositToUser` (con `no_bonus:true` si no llevan bono nuestro).
- **Rollover GLOBAL de bonos (#278, 2026-09-16):** `Config['bonusRolloverGlobal']`
  `{enabled, x, fallback}` (`fallback` = #354, ver arriba; default ON, x3; opciones 0/2/3/5/10; `GET/POST
  /api/admin/bonus-rollover`, card en Configuración). `giroxService.setRolloverResolver`
  recibe el efectivo desde server.js y lo aplica en `creditGift`, `creditUserBalance`
  con `multiplier` y el `bonus_multiplier` de `depositToUser` cuando la carga lleva bono
  → TODOS los bonos salen con el mismo rollover; `ignoreGlobalRollover:true` lo evita
  (comisiones de referidos, devoluciones de retiro). Se valida contra
  `bonus.multipliers` de la plataforma: no permitido ⇒ el siguiente permitido hacia
  arriba (`effective`/`snapped`). `applyGlobalRollover(x)` en server.js para los puntos
  donde el valor se muestra o registra.
- `depositToUser` acepta `wagering` opcional (`multiplier`, `bonus_percent`,
  `bonus_amount`, `bonus_multiplier`). Caso raro documentado: la carga se acredita pero
  el bono falla (`wagering.bonus.status === 'failed'`) → se marca `bonusFailed` y se
  loguea en ERROR. **No reintentar el depósito completo** (la reference devolvería
  duplicate): escalar a soporte de 1girox.

### 4.6 Stats por jugador — netwin y apostado (Partner API v1.8/v1.9)

**Actualizado 2026-08-03.** Desde la v1.8/v1.9 (2026-07-31, WORKLOG #101) los stats
salen de la MISMA Partner API, con la misma `X-Api-Key` y por **username**:

- `GET /players/{username}/stats?from&to` → `girox.getPlayerStats()`.
- `POST /players/stats/batch` (hasta **100 usuarios** por request) →
  `girox.getPlayersStatsBatch()`. Es lo que hace viables los referidos y el motor
  VIP sin comerse el cupo de 60 req/min.
- Devuelven `totals` + `categories.casino/sports`, cada uno con `bets_count`,
  **`wagered` (apostado)**, `payout` y `netwin` — todo en **PESOS**. Desde 2026-09-10
  (sección 2.10 del manual actualizado) también **`bonus: { granted, still_locked }`** a nivel
  jugador: bono OTORGADO en el rango y cuánto sigue bloqueado por rollover. El parser
  lo expone como `bonusGranted` / `bonusStillLocked` (0 si falta). Lo usan el cashback
  (máximo tramo a tramo con la suma local de regalos — `User.cashbackCarryGranted` se
  pliega con `cashbackCarryNet`) y los reembolsos semanal/mensual (`netwin − granted`).
  A nivel apuesta la plataforma NO sabe qué parte fue bono (saldo unificado con candado).
- ⚠️ `netwin` POSITIVO = el jugador PERDIÓ (base del reembolso); negativo = ganó.
- Rango **máximo 92 días** por consulta, evaluado en **hora argentina** del lado de
  la plataforma (`formatStatsDate` ancla a -03:00).
- **Sólo CASINO** por decisión del owner (2026-07-31): reembolsos y comisiones usan
  `casinoNetwin` (`GIROX_NETWIN_SCOPE=total` incluiría sports); el motor VIP usa
  `categories.casino.wagered` (`VIP_WAGER_SCOPE=total` ídem).
- El `not_found` del batch mezcla "no existe" y "no es tuyo" a propósito (lo aclara
  el manual): se trata igual — sin stats.

**La comisión de referidos no viene del proveedor:** 1girox devuelve todos los campos
`commission` en 0, así que la tasa es NUESTRA y se aplica UNA vez sobre el netwin del
referido. Desde #317 el % de cada referidor sale de
**`referralTierService.resolveReferralRate(user)`** (async): override por usuario
(`referralRateOverride`) > **niveles** por referidos ACTIVOS (`Config['referralMilestones']`,
si `enabled`) > **% plano** (comando `/sys_referidos_pct` → env
`GIROX_REFERRAL_COMMISSION_PCT` → 3%; en memoria vía `refreshReferralRateFromCommand`, se
relee al arrancar y cada 60 s). "Activo" = cargas reales acumuladas (`Transaction deposit`,
`metadata.source` fuera de `NON_BANK_SOURCES`) ≥ `minChargedARS`. No reintroducir la tasa
encadenada (8% × 7%). El netwin mensual por referido lo lee
`referralCalculationService.getReferredNetwinForRange` (getPlayerStats + mapStatsToRevenue,
mismo alcance que el cálculo) — lo usan el cálculo, el tablero del cliente y el admin.

**`giroxUserId`** — el propio `stats` devuelve el ID numérico del jugador y los flujos
lo persisten "gratis" (update condicional sólo si estaba vacío). Ya NO bloquea nada:
todo va por username.

🪦 **Lo que había acá antes:** `giroxReportsService.js` scrapeaba el panel
`admin.1girox.com` con un Bearer de sesión auto-renovable (base64+deflate) y el ID se
buscaba con `POST /users/fetch` (LIKE ambiguo). Era el punto más frágil de toda la
integración. **ELIMINADO el 2026-07-31** junto con `GIROX_ADMIN_USER/PASS/TOKEN`,
`GIROX_ADMIN_BASE_URL` y `GIROX_AGENT_USER_ID`.

### 4.7 Migración de la base (`scripts/migrate-users-to-girox.js`)

- **Dry-run por default**: sin flags no escribe nada (ni en Mongo ni en 1girox); para
  escribir hay que pasar `--execute`. Un argumento desconocido ABORTA. Otros flags:
  `--limit=N`, `--username=xxx`, `--retry-errors`.
- **Throttling**: cada usuario consume hasta 3 llamadas (existe? + alta + búsqueda del
  ID). Default `GIROX_MIGRATION_DELAY_MS=2500` (~24 usuarios/min). Si aparecen 429,
  **SUBIR** el delay: la cuota es compartida con producción.
- **Reanudable e idempotente**: el estado vive en Mongo (`giroxSyncStatus` /
  `giroxUserId`), no en un archivo. Los `synced`/`linked` con ID se saltean; a los que
  tienen cuenta pero les faltó el ID sólo se les reintenta el ID.
- **Las contraseñas NO se migran**: las locales son bcrypt, irrecuperables por diseño.
  Cada cuenta se crea en 1girox con una clave random fuerte que no se guarda en ningún
  lado, y el usuario queda con `giroxPasswordSynced:false`. No deja a nadie afuera: al
  casino se entra por SSO. La clave real se replica en el próximo login o cambio de
  contraseña en VIPCARGAS (server.js ~L3614) y ahí pasa a `true`.
- **No toca `jugaygana*`**: se conservan para revertir.
- Usernames válidos en 1girox: **3-18 caracteres, sólo `[A-Za-z0-9_]`**. Los que no
  pasan quedan en `giroxSyncStatus:'invalid_username'` y necesitan decisión manual.

### 4.8 Variables de entorno

Todas **lazy**: se leen en runtime, NUNCA en el `require()` (SSM carga después) —
por eso `giroxService`/`giroxReportsService`/`giroxPublisherKeys` usan getters y
construyen el cliente HTTP on-demand. Congelarlas en una const de módulo es el bug que
tenían los 4 clientes viejos.

| Variable | Default | Para qué |
|---|---|---|
| `GIROX_API_URL` | — | Base de la Partner API, sin barra final (ej. `https://api.1girox.com/api/v1`) |
| `GIROX_API_KEY` | — | Header `X-Api-Key` de la cuenta MASTER (`pk_...`). **SSM, nunca en el repo** |
| `GIROX_PLAY_URL` | `https://1girox.com` | Sitio del jugador (fallback si el SSO falla) |
| `GIROX_NETWIN_SCOPE` | `casino` | `casino` \| `total` (incluiría sports) en reembolsos/comisiones |
| `GIROX_MAX_RPM` | `55` | Techo local de requests/min **por instancia** |
| `GIROX_REFERRAL_COMMISSION_PCT` | `8` | % de netwin que es owner-revenue (el proveedor ya no la informa) |
| `VIP_USD_ARS_RATE` | `1500` | Tasa USD→ARS de los umbrales VIP (los umbrales de Stake están en USD) |
| `VIP_WAGER_SCOPE` | `casino` | Qué apostado suma para el nivel (`casino` \| `total`) |
| `VIP_WAGER_EPOCH` | `2026-07` | Primer mes que se acumula (cuando arrancó 1girox) |
| `VIP_ACTIVE_DAYS` | `3` | Días de `lastLogin` que definen "activo" para el tick de 30 min |
| `VIP_STATS_TIMEOUT_MS` | — (usa `GIROX_STATS_BATCH_TIMEOUT_MS`, 45000) | Espera por request de las lecturas de stats del VIP (mín. 5000). Solo el VIP (#364) |
| `REFUND_CLAIM_STATS_TIMEOUT_MS` | `35000` | UN intento de lectura del período al COBRAR un reembolso (5–40 s, cola de rate limit ≤ 5 s: lectura + crédito antes del corte de 60 s de nginx). La pantalla (`/api/refunds/status`) usa `staleOk`: la última lectura buena al instante (refresco de fondo de 50 s si tiene > 10 min, 3 min de enfriamiento si falla) o, sin lectura guardada, UNA lectura larga de fondo por clave (espera ~18 s, si no → `code:'pending'`). Lo viejo NUNCA llega a un pago (#365) |

Opcionales/afinado: `GIROX_TIMEOUT_MS` (20000) y las `GIROX_MIGRATION_*` del script.
🪦 `GIROX_ADMIN_*` y `GIROX_AGENT_USER_ID` se fueron con el scraping del panel (#101).

Si falta la config, el arranque lo grita por consola: `girox.isEnabled()` se chequea
en el bootstrap (y `GET /api/admin/girox/health` es el diagnóstico completo).

### 4.9 Login único (SSO) — el botón CASINO

`POST /api/platform/session` (alias histórico `POST /api/auth/platform-login`,
mismo handler, ~L4250) → `girox.createSession(username)` →
`POST /players/{username}/session` de 1girox → **`redirect_url` con un código de UN
SOLO USO que vence a los 60 segundos**. No se cachea ni se persiste; el front redirige
apenas lo recibe. **No se le pide la contraseña al usuario**: ya está autenticado en
VIPCARGAS con su JWT, y el cliente nunca más necesita conocer su clave del casino.

- ⚠️ **Trampa del bloqueador de pop-ups** (`VIP.ui.enterCasino`, `public/js/ui.js`): el
  link viene de un fetch asíncrono y los navegadores —sobre todo en mobile— bloquean
  `window.open` fuera del gesto del usuario. Por eso **la pestaña se abre PRIMERO,
  vacía** (con un "🎰 Entrando al casino…"), y recién después se le cambia la URL. Si
  igual la bloquearon, se navega en la pestaña actual. Si el SSO falla, se cierra la
  pestaña y se cae al modal de acceso manual. Hay guard anti-doble-click
  (`_casinoOpening`). **No mover el `window.open` después del `await`.**
- **Página del casino desde COMANDOS (#346):** `/sys_casino_url` (vacío = `GIROX_PLAY_URL` / 1girox.com; solo
  https, `_cleanCasinoUrl`). `_refreshCasinoUrl()` (arranque + cada 60 s + al guardar/vaciar el comando) →
  `girox.setPlayUrlOverride(url)` + `_setCasinoFrameOrigin(origin)`. `createSession` devuelve el `redirect_url` con
  ESE protocolo+dominio (`applyPlayDomain`: camino `/auth/sso?code=…` intacto) y `platformRedirectUrl` = el original.
  Tiene que ser un dominio espejo del MISMO casino de 1girox. La PWA toma `playUrl` de `GET /api/config/access` para
  el respaldo sin SSO. Test: `node scripts/test-casino-url.js`.
- **Auto-reparación**: si 1girox responde `player_not_found` (usuario que el script de
  migración no alcanzó, o creado mientras la migración corría), el backend lo crea al
  vuelo con una contraseña random, actualiza `giroxSyncStatus` y reintenta UNA vez.

## 5. Flujos principales

- **Registro**: `POST /api/auth/register` (user+pass; OTP solo si manda teléfono) o
  `register-quick` (link de pauta con campaignCode válido, sin SMS,
  phoneVerificationPending=true → no puede retirar hasta verificar). Crea en 1girox
  PRIMERO (`girox.syncUserToPlatform`); guarda atribución, fbc/fbp, registrationIp.
  Crea ChatStatus solo el flujo público (los usuarios creados por admin/publisher NO —
  evita chats vacíos).
  **Alta pública = nunca vincular (#368, réplica #279c de BUFFALOGIROX):** si 1girox contesta que el
  usuario YA existe (`alreadyExists`), `/api/auth/register` (y `register-quick`, cerrado con 410) responden
  400 "Ese nombre de usuario ya está en uso. Elegí otro." y `/api/landing/signup` 409 (su usuario lleva
  sufijo al azar: otro intento sale con otro nombre; por key de publicista ya se rechazaba como `!success`),
  ANTES de crear User / ChatStatus / ReferralEvent. Antes se vinculaba ese jugador a una cuenta nueva con la
  clave del que se registraba (robo de cuenta y saldo con solo un SMS propio). Ese jugador entra por el
  LOGIN (valida su clave de 1girox) o lo vincula un cajero. Las altas del staff (panel, publisher_admin) no
  cambian. Test: `node scripts/test-signup-no-link.js`.
- **Login**: `POST /api/auth/login` (~L3361). `findUserByUsernameCI` con
  `critical:true` (fallback regex SIEMPRE disponible — nadie queda afuera). Si no existe
  local pero SÍ en 1girox, se crea la cuenta local al vuelo (cubre jugadores que nunca
  pasaron por VIPCARGAS). Soporta login por teléfono, OTP y `temporaryCode`. Roles staff
  reciben las cookies admin. JWT 30d (registro: 90d). **Efecto lateral importante**: si
  el usuario todavía tiene `giroxPasswordSynced:false`, acá se aprovecha que la clave
  viaja en claro para replicarla en 1girox (fire-and-forget, una sola vez por usuario).
- **Alta por publisher_admin**: `giroxPublisherKeys.createUserAsPublisher(campaignCode)`
  firma el `POST /players` con la **API key de la campaña**, así el jugador queda colgado
  del publicista correcto en la jerarquía. Sin key configurada (o si falla) → fallback a
  `girox.syncUserToPlatform` con la key master. ⚠️ Si el username YA existía en 1girox,
  queda bajo el agente que lo creó primero: recrearlo con otra key NO lo mueve de rama.
  Cargas, retiros y bonos van SIEMPRE por la key master (los depósitos salen del saldo
  del dueño de la key — que es lo que queremos).
  **Multi-publicista (2026-08-07):** una cuenta publisher_admin puede tener VARIAS
  campañas (`User.publisherCampaignCodes`, lista; `publisherCampaignCode` queda como
  "principal"/compat = la primera). Los permitidos se resuelven SIEMPRE con
  `_publisherCodesOf(employee)` (server.js, unión de ambos campos). Con 2+ campañas el
  create-user exige `body.campaignCode` (validado contra su lista — un código ajeno da
  403), el selector del panel lo manda y los influencers se piden por campaña
  (`GET .../influencers?campaign=`). my-stats/users agregan sobre TODAS
  (`acquisitionCampaign: {$in}`); la lista "Mis usuarios" acepta `?campaign=` para
  filtrar y muestra a qué publicista pertenece cada usuario. La gestión del admin
  (POST/PUT `/api/admin/publisher-admins`) acepta `campaignCodes` (lista) o el legacy
  `campaignCode`.
- **Pauta / vanity URL**: `GET /:code` matchea Campaign.code exacto (DB directa) o slug
  del publisher (cache 30s). Setea cookie httpOnly `vip_campaign` (60 días) → el server
  reinyecta el código en CADA carga SPA (`renderIndexHtml`) para que "registro sin SMS"
  sea determinístico (las webviews de Meta rompen localStorage).
- **Bienvenida**: `POST /api/messages/welcome` — mensajes de SISTEMA + upsert de
  ChatStatus. Throttle 24h server-side. Guard `_isStaleClientWelcome` descarta
  bienvenidas-fantasma de PWA cacheadas viejas.
- **Chat**: HTTP `POST /api/messages/send` + socket `send_message` (misma lógica
  duplicada: validaciones, comandos `/`, SLA, comprobantes). Imagen de cliente →
  `analyzeComprobanteFromMessage` (IA, fire-and-forget) → aviso adminOnly
  (duplicado/verificado/manual) → `hgcashMatchFromComprobante`.
- **Carga manual**: `POST /api/admin/deposit` → `girox.depositToUser` con
  `reference = vip-dep-<txId>` (el uuid se genera ANTES de llamar y después se reusa
  como `Transaction.id`: así una operación de 1girox se rastrea hasta su fila local y
  viceversa). El bonus va como segunda llamada (`vip-depbonus-<txId>`); el mensaje al
  cliente refleja el resultado REAL y si el bonus falla → alerta adminOnly.
  Consume PromoBonus vigente y movimiento hgcash
  pendiente del mismo monto (`hgcashConsumeOnManualDeposit`). Mensajes `/sys_deposit*`,
  `/sys_reminder`, `/sys_install_app`, `/sys_recover_100`.
- **Meta: alcance por publicista (#250, 2026-08-28).** Slots `META_PIXEL_ID_N` +
  `META_CAPI_ACCESS_TOKEN_N` (2..9) llevan opcionalmente `META_PIXEL_PUBLISHER_N` =
  publicista (`Campaign.publisher`) y/o códigos de campaña, separados por coma. Con eso:
  (a) **CAPI** (`metaCapiService.sendEvent`): el partner recibe solo alta + FTD (#221) **y
  solo de usuarios de ese publicista** — el dueño del evento se resuelve por
  `opts.publisher/campaignCode` o por el usuario (`lastTouchCampaign → acquisitionCampaign
  → giroxOwnerCampaign` → `Campaign.publisher`, cache 5 min); (b) **pixel del navegador**:
  `GET /api/meta-pixel-id?c=CODIGO` → `pixelIdsForCampaign` = **SOLO** los partners con
  ese alcance asignado (ni el propio ni los sin asignar). Sin código → `[]` y la landing
  **no carga fbevents.js** (ningún pixel). La landing manda `c` = `resolveCampaign()`
  (`?p=`/`?campaign=`/segmento de path); sin fallback. El pixel propio recibe alta/FTD/
  todo por CAPI únicamente. Cambiar el alcance = editar SSM + reiniciar. Flags por
  slot (#284): `META_PIXEL_CAPIONLY_N=1` (solo CAPI: no se carga en la landing) y
  `META_PIXEL_ALLPURCHASES_N=1` (todas las compras, no solo FTD). Diagnóstico por
  usuario: `GET /api/admin/meta-diag?username=` (#283).
- **Ruleta de bienvenida (#214, rehecha #251 2026-08-28).** Una vez por cuenta; premio
  ponderado server-side. **Cash** → `depositToUser` con `multiplier` (rollover del premio,
  o si es 0 el global del fueguito `getFireRolloverMultiplier`) — NO `/bonus`; reference
  `vip-wroul-<userId>`. **Percent** → queda `pending` y lo consumen, con reserva atómica
  `claimWelcomeRoulettePercent(userId, usedBy)` / `revertWelcomeRoulettePercent`: (a) la
  carga manual SIN bonus del agente (prioridad sobre bono de 1ª carga), (b) la **auto-carga
  hgcash** (`usedBy:'auto-hgcash'`, prioridad sobre bono de 1ª carga), (c) la carga manual
  CON bonus del agente lo marca usado sin sumarlo, (d) botón "Marcar usado" del panel.
  Cada camino deja nota adminOnly 🎡. `GET /api/welcome-roulette/status` devuelve `prize`
  completo → el widget tiene la pantalla **"🎡 Mi premio de la ruleta"** (estado
  `roulette-prize`, reabrible desde el inicio). La rueda en sí abre en **overlay a
  pantalla completa** (`#wrOverlay`, `_renderRoulette` / `casinoRouletteClose`), no en el
  área del chat. Panel: banner `#chatRouletteBanner`
  (`GET/POST /api/admin/welcome-roulette/user/:userId[/use]`). Reset por usuario para
  pruebas (#293): `POST /api/admin/roulette/reset-user` `{userId|username, welcome,
  daily}` (solo admin general) → bienvenida a `'none'` + borra el giro de HOY de la
  diaria; emite `rewards_changed` al cliente. No devuelve lo ya acreditado.
- **Link de landing con otra sesión en el celular (#309/#309b/#312):** la PWA pregunta
  con cuál seguir; "seguir con la vieja" → `POST /api/auth/access-link/discard` desactiva
  la cuenta nueva (`duplicateOfUserId`, tag `duplicado-landing`; vieja tag
  `volvio-por-pauta`); "la nueva" → `POST /api/auth/account-replaced` bloquea la vieja
  (`replacedBy*`, tag `reemplazada`) y marca la nueva (`replacesUserId`, tag `reemplazo`).
  Listado: `GET /api/admin/campaign-returns` → panel "🔁 Volvieron por pauta".
- **Dos formas de cargar (#295).** `User.depositMode` `'auto'|'manual'|null`. El widget
  pregunta al primer "Depositar" (`casinoBotGo('deposit-mode')`); `auto` = tarjeta CBU +
  comprobante (pipeline IA/hgcash); `manual` = `casinoBotManualDeposit()` monta el chat
  real y llama `POST /api/deposit/manual-start` (mensaje `/sys_carga_manual`, throttle
  2 hs, nota adminOnly al panel). `POST /api/user/deposit-mode` guarda la elección;
  `/api/rewards/summary.depositMode` la sincroniza entre dispositivos (localStorage
  `vip_deposit_mode`). Panel: etiqueta 💬 CARGA MANUAL / ⚡ AUTO junto al nombre del chat.
- **Bonos aplicados dentro de una carga (#303):** % de ruleta diaria/bienvenida, bono
  1ª carga y lote dejan además una Transaction `bonus` propia
  (`_recordAppliedBonusTx`, `metadata.appliedOnDeposit:true` → la base del cashback
  la excluye porque ya cuenta `deposit.bonus`); el giro diario pasa a
  `percent_used` (`_markDailySpinPctUsed`). **El % EXTRA vence a las 24 h del giro
  (#305):** `_expireDailyRoulettePct` (cron 15 min + lazy en claim/status) → giro
  `percent_expired`, nota ⌛ en el chat.
- **Hub "🎁 PREMIOS" + Ruleta diaria v2 + Cashback instantáneo (#254, 2026-09-01).**
  Botón flotante `#casinoRewardsBtn` (izquierda del casino, puntito rojo si hay algo
  reclamable) → overlay `#rwHubOverlay` con 3 tarjetas; `GET /api/rewards/summary` trae
  todo en un request (el netwin del cashback sólo se consulta si el cliente cargó en 7d).
  **Ruleta diaria v2:** premios configurables en `Config['dailyRoulette']` (percent/cash/
  none + peso + rollover; gates `requireDeposits` default 1 y `requireAppInstalled`
  default off; editor en la sección Ruleta del panel, `GET/POST /api/admin/daily-roulette`).
  Cash → `depositToUser` con `multiplier` (ref `vip-roulette-<spinId>`, budget-pacing
  intacto); percent → `User.dailyRoulettePendingPct/Label` (un pendiente, el nuevo pisa),
  consumido con `claimDailyRoulettePercent`/`revert…` en carga manual (prioridad:
  bonus agente > bienvenida > diaria > 1ª carga) y hgcash. `DailyRouletteSpin` suma
  `prizeType/prizePct/rolloverX` y status `percent_pending`.
  **Cashback instantáneo:** `Config['instantCashback']` {pct 5, rolloverX 2, minArs 300,
  maxDailyArs 50000} (`GET/POST /api/admin/instant-cashback`, card en el panel).
  `reclamable = max(0, pct×(netwinHoy − cobradoHoy) − cobradoHoy)` (netwin casino del
  día ART vía Partner API; sin "reembolso del reembolso"). Reclamo: modelo
  `CashbackClaim` (índice único userId+dateKey+seq), reference `vip-cbk-<user>-<día>-<seq>`
  (reintento = misma reference → la plataforma dedupe), crédito por depósito con
  `multiplier`. Lo cobrado se DESCUENTA del reembolso semanal/mensual (claim y status).
- **Credenciales hgcash desde el panel (#320):** token de API y secreto del webhook se pueden
  cargar en panel → Banco automático → "🔐 Cuenta hgcash conectada" (solo admin general,
  `GET/POST/DELETE /api/admin/hgcash/credentials`). Se guardan CIFRADOS (AES-256-GCM, clave
  derivada de JWT_SECRET) en `Config['hgcashCredentials']`; cada instancia los carga en
  memoria al arrancar y cada 60 s (`_loadHgcashCredentials` → `hgcashPay.setTokenOverride`).
  Prioridad panel > SSM (`HGCASH_API_TOKEN`/`HGCASH_WEBHOOK_SECRET` quedan de respaldo). El
  token se prueba con `GET /accounts` antes de guardar; al cambiarlo se limpia el
  `accountId` cacheado. Webhook (#323): si hay secreto en el panel se acepta SOLO ese (el de
  SSM deja de valer → los avisos de la cuenta hgcash vieja se rechazan); sin secreto en el
  panel vale el de SSM. ⚠️ Si cambia JWT_SECRET lo del panel no se descifra → cae a SSM y el
  panel lo avisa. ⚠️ Si las dos cuentas hgcash comparten el MISMO secreto/usuario, esto no
  alcanza: no hay filtro por CBU de destino (pendiente).
- **AUTO-CARGA hgcash** (`POST /api/hgcash/webhook`, firma HMAC sobre rawBody,
  fail-closed en prod): guarda BankMovement → matching contra Comprobantes por
  monto + (N° operación==coelsa/externalID, o nombre de origen + destino consistente)
  dentro de una ventana (60min desde comprobante / 10min desde movimiento). Ambigüedad
  → NO carga. `hgcashAutoCarga`: claims atómicos de movimiento y comprobante → modo
  sombra o real → **mínimo $2.000** (menor → needs_review + aviso) → candado
  HgcashCharge por coelsa → guard anti-duplicado (misma carga <8min → needs_review) →
  registro compartido entre apps si está prendido (#369, §13) →
  `depositToUser` con `reference = vip-hg-<coelsa|movementId>` (**doble candado**: el
  índice único de HgcashCharge de nuestro lado y la idempotencia de 1girox del otro) →
  Transaction + mensaje + SLA. Fallo → se BORRA el HgcashCharge y es reintentable hasta
  3 veces (la reference estable impide que el reintento duplique la carga).
  Si el reintento vuelve como `duplicate` (#359), el bono se da por aplicado solo si 1girox informa el MISMO
  (`wagering.bonus`); si no, se liberan las reservas de bonos y queda nota interna. Desde #359 `charged = true` se marca
  apenas 1girox confirma la carga (un error de Mongo después ya no borra el candado ni dispara reintento).
  **Fan-out** (#94, panel #322): reenvía el webhook crudo+firma a las otras páginas que
  comparten la cuenta hgcash. Destinos: `Config['hgcashFanout'].urls` (panel → Banco
  automático → "🔁 Reenviar los avisos…", hasta 5, `GET/POST/DELETE /api/admin/hgcash/fanout`);
  si ese Config no existe vale `HGCASH_FANOUT_URL` ('off' = apagado; default
  autoreembolsos.com). Anti-círculo: un aviso que llega con `X-Forwarded-By` no se reenvía y
  nunca se reenvía a la URL propia. Las otras páginas necesitan el MISMO secreto del webhook.
- **Regla de APERTURA/CIERRE de chats (owner 2026-08-25/26, #243/#246):** el chat
  va a **Abiertos** SOLO cuando hace falta un agente; si todo fue automático, queda o
  vuelve a **Cerrado**. Concretamente:
  - Reabre a Abiertos (`_reopenChatForManualCharge` + socket `chat_moved` by 'sistema'):
    texto del cliente (soporte); auto-carga FALLIDA; modo sombra; bajo mínimo; posible
    duplicado (<8min); duplicado REAL por coelsa; comprobante REPETIDO por IA (mismo u
    otro usuario); match AMBIGUO; hgcash APAGADO (toda carga es manual); y comprobante
    verificado **sin transferencia que coincida**: abre **al instante**
    (`_scheduleNoMatchAlert`; `HGCASH_NOMATCH_GRACE_SEC`=0, >0 = margen opcional con
    timer en la instancia); el barrido `_runStaleComprobanteSweep` (`HGCASH_STALE_MIN`=5) queda de
    red de seguridad (reinicios). Ambos pasan por `_alertStaleComprobante` (claim
    atómico `staleAlertedAt`). Cubre banco sin API / transferencia que nunca llegó /
    datos que no matchean.
  - NO abre: imagen del cliente por sí sola; registro (nace cerrado); pedido de CBU;
    carga automática OK.
  - **Cierra por Sistema** (`_closeChatBySystem`, solo si estaba en 'open'; Pagos/
    Comunidad no se tocan): auto-carga hgcash acreditada → mensaje interno "Chat
    cerrado por: Sistema (carga automática acreditada)" + socket `chat_closed`.
  - Anti-repetición del barrido: `Comprobante.staleAlertedAt` (claim atómico) + los
    casos que ya reabrieron lo marcan (`_markComprobanteAlerted`) o cambian
    `bankMatchStatus`. Sólo comprobantes posteriores al boot del proceso (un deploy no
    abre chats viejos). Si hubo un depósito al usuario después del comprobante, no abre.
- **Retiro self-service**: `POST /api/withdrawal/request` — exige phoneVerified, lock
  anti-doble, chequeo de saldo (UX), dedup 10min → crea PendingPayout
  (`deductAtPay:true`, SIN descontar) → mueve el chat a Pagos. El AGENTE confirma:
  `POST /api/admin/payouts/:id/pay` → `_deductChipsAtConfirm` (saldo **`available`**, no
  `balance` — ver §4.5 → `withdrawFromUser` con `reference = vip-payout-<payoutId>` →
  verificación anti-fantasma de que bajó) → cash-out hgcash (externalID=payout.id =
  idempotencia; retry con accountId fresco ante 403) → webhook/poller confirma DONE →
  aviso `/sys_payout_paid` + comprobante PDF (foto vía mupdf + link permanente
  `/api/payout-receipt/:id`). Rechazo (`/cancel`): si NO se descontó → nada que
  devolver; si se descontó → devolución (split bonus/fichas para pagos legacy).
  `pay-other-bank` = pago manual (descuenta igual). Poller `_pollPayingPayouts` cada
  45s (últimas 2h) cubre webhooks perdidos.
- **Reembolsos**: `POST /api/refunds/claim/{daily|weekly|monthly}` — lock Redis,
  ventanas de `models/refunds.js` (diario: cualquier día, lo de AYER, un reclamo por
  día reembolsado; semanal: lunes/martes; mensual: desde día 7), rangos en hora ART
  de `src/utils/periodRanges.js`, NETWIN real de `girox.getPlayerStats(username, …)`
  (**sólo casino**, ver §4.6; por username, sin gate de ID). El % sale del RANGO por
  pérdida del período (`src/utils/refundTiers.js`). **Regla anti "reembolso de
  reembolso" (#297, 2026-09-24):** el DIARIO paga la pérdida de ayer día por día sin
  mirar lo previo; el SEMANAL toma la pérdida NETA de la semana y **descuenta la base
  ya reembolsada por los diarios** (`_dailyRefundBaseBetween`); el MENSUAL descuenta
  diarios + semanales del mes (`_weeklyRefundBaseInMonth`, semana = la que arranca en
  el mes). `RefundClaim.netAmount` guarda la base EFECTIVAMENTE reembolsada en ese
  reclamo (ya neta de lo previo); el % sale de la pérdida total del período y se
  aplica sobre lo que queda. El status manda `alreadyRefunded` (BASE de pérdida ya
  cubierta) y `alreadyPaid` (PLATA cobrada en esos reclamos, #316) — al cliente se le
  muestra `alreadyPaid`; mostrarle la base confundía ("Ya reembolsado $159.222"). Interruptor `Config['refundDailyEnabled']` (default ON).
  **Requieren la APP instalada (#301):** `_refundAppGate` (token FCM `standalone`,
  mismo criterio que la ruleta diaria) → `needsApp` en status y en el claim.
  El diario se había eliminado el 2026-08-07 y volvió el 2026-09-24. **Desde
  2026-08-05 los rangos son EDITABLES desde el panel y CADA PERÍODO tiene su propia
  escalera**: `Config['refundTiersByPeriod']`
  (`{daily/weekly/monthly: [{name,pct,max}]}`),
  leída SIN cache por `getRefundTiersByPeriod()` (server.js) con fallback a
  `DEFAULT_TIERS` (3/6/10%) por período si falta/es inválida. Validación en
  `refundTiers.normalizeTiers` (1-6 rangos, % 0-100, umbrales crecientes, último
  sin techo). Endpoints `GET/POST /api/admin/refund-tiers` (solo admin general);
  el POST devuelve `commandWarnings` = comandos `/sys_*` cuyo texto menciona
  porcentajes (esos se editan A MANO desde COMANDOS). El status manda
  `tiersByPeriod` (+ `tiers` legacy = la del semanal). **Mínimos para COBRAR
  (2026-08-10):** `Config['refundMinimums']` (`{weekly, monthly}`, defaults
  $1.500/$5.000, 0 = sin mínimo), leída SIN cache por `getRefundMinimums()`.
  Si el reembolso calculado da > $0 pero MENOS que el mínimo, el claim rechaza
  ANTES de la reserva atómica (no quema el período) con el mínimo VIGENTE en el
  mensaje (`belowMinimum:true, minAmount`). Se editan en la misma card de
  rangos del panel y viajan en el mismo GET/POST de refund-tiers (`minimums`
  es opcional en el body: un panel cacheado viejo no los pisa). El status
  manda `minAmount` y `belowMinimum` por período. Los viejos
  Config['refundPercents'] quedaron `enUso:false` y su card del panel fue
  reemplazada por el editor de rangos. **El RefundClaim se CREA antes de acreditar** (el índice único
  `userId+type+periodKey` es el candado atómico contra doble cobro; si el crédito
  falla se borra la reserva). El crédito va por `creditUserBalance` → `creditGift`
  (BONO de 1girox, §4.5) con la reference derivada del período.
  Ver #96 y §4.4. ⚠️ En la UI los reembolsos muestran SOLO el % — los nombres
  Bronce/Plata/Oro son del nivel VIP (abajo).
- **Niveles VIP** (2026-08-03, réplica de Stake): se sube por APOSTADO acumulado de
  por vida (buckets `VipWagerMonth`, ver §2 y el motor en
  `src/services/vipLevelService.js`). Escalera en `src/utils/vipLevels.js`: umbrales
  de Stake en USD × `VIP_USD_ARS_RATE` (1500) — Bronce $15M ARS … Diamante V $750.000M.
  Cada nivel destraba: (a) **bono one-time** al alcanzarlo (lo acredita el motor con
  `creditGift` (bono, §4.5), reference `vip-lvl-<userId>-<idx>`, aviso por chat+push vía
  `/sys_vip_levelup`; `duplicate:true` = otra instancia ya pagó → no re-notificar) y
  (b) **rakeback semanal**: `POST /api/vip/rakeback/claim` paga `rakebackPct` del
  APOSTADO de casino de la semana pasada (gane o pierda) — mismo patrón de reserva
  atómica que los reembolsos (RefundClaim type `rakeback`, periodKey
  `rake:<lunes>`, reference `vip-rake-<lunes>-<userId>`). Estado:
  `GET /api/vip/status` (nivel, progreso, escalera, rakeback). El nivel NUNCA baja;
  `lifetimeWagered` sólo se escribe con `$max`. **On/off desde el panel** (SOLO admin
  general, `GET/POST /api/admin/vip-levels` → flag `vip_levels_disabled` en Config;
  apagado = no acumula, no paga, la PWA oculta la sección; reactivar recupera todo
  solo porque los buckets se recalculan con `$set`).
  **Lectura PARCIAL (#364, réplica #277 de BUFFALOGIROX):** el motor pide el batch de stats con
  `{ partial:true, retryable:false }` (`_statsOpts`): una tanda de key de publicista que se corta ya no tira
  los datos de los demás (se guarda lo que contestó; los cortados se reintentan en el próximo tick y sus meses
  pasados no quedan cerrados; `summary.errors += 1`). Los demás callers de `getPlayersStatsBatch`
  (reembolsos, referidos, sorteos) NO pasan `partial` y conservan el contrato de siempre (una tanda falla ⇒ todo falla).
- **Referidos**: preview/calculate (delta incremental sobre ledger de payouts) /
  payout (acredita con `giroxService.creditUserBalance`, `ignoreGlobalRollover:true`,
  reference `vip-refcom-<payoutId>` reusando el documento de intentos fallidos).
  Comisión = **% del nivel × netwin de casino del referido** (§4.6, #317).
  **Pago AUTOMÁTICO el día 1** (`_runMonthlyReferralPayout`, reserva
  `Config referral_autorun_<YYYY-MM>`, `adminUsername:'auto-referidos'`); los botones
  del panel siguen para casos puntuales. Ver §4.6.
  **Referidos 2.0 (#317, réplica #168-#175 del gemelo):**
  - Cliente: `GET /api/referrals/dashboard` (link, totales, tabla por referido con el
    netwin del MES en vivo — mes ART en curso, cache 15 min por usuario, concurrencia 4,
    tope 60 — y el nivel/próximo nivel). PWA: modal `#referralModal` + popup
    `#referralPromoModal` (1× cada 24 h por dispositivo — #319, `?refpromo=1` lo fuerza) + chooser de compartir
    (WhatsApp / Telegram / share nativo / copiar; texto = `/sys_referidos_compartir`).
    Ambos con z-index 2147483000 (arriba del casino y del hub). La tarjeta "Invitá y ganá"
    de PREMIOS y el banner del asistente abren ese modal; `/api/rewards/summary` manda
    `referralPct` (máximo si hay niveles), `referralMyPct` y `referralTiersOn`.
  - Link: `PUBLIC_BASE_URL/?ref=CODE` (`/linkreferido?ref=` redirige, para links viejos).
    `app.js` guarda el código 30 días (`localStorage vip_ref`), lo deja FIJO en el
    registro (`window._vipRefLocked`, prioridad sobre la pauta) y, si llegó por el link
    sin sesión, abre el registro solo.
  - Admin: `GET /api/referrals/admin/activity?months=N` (actividad, ventanas 7/30 d,
    serie diaria, mes a mes, por referidor — NO consulta 1girox), detalle del referidor
    con cargas y netwin histórico + `GET /api/admin/referrals/:userId/netwin` (netwin del
    mes en vivo, tope 80). `GET/POST /api/admin/referrals/milestones-config` (niveles) y
    `GET/POST /api/admin/referral-rate` (% plano → escribe `/sys_referidos_pct`), solo
    admin general. Panel: sección Referidos (actividad, ranking, niveles, cálculo/pago,
    referidores, detalle, pagos, auditoría) + card "🤝 Comisión de referidos" en COMANDOS.
- **Ruleta diaria** (v2, ver "Hub PREMIOS" arriba): gates configurables en
  `Config['dailyRoulette']` (cargas mínimas en los últimos `depositDays` días, default
  7 — #306; app instalada), cooldown de 24 h desde el último giro. Pick ponderado +
  **budget pacing** (si excede → SIN PREMIO). Cash → `creditGift` (bono,
  `vip-roulette-<spinId>`); `credit_failed` → retry desde el panel con la MISMA
  reference. % EXTRA → pendiente que vence a las 24 h (#305).
- **Fueguito**: reclamo diario sin requisitos; premios de hitos (editables en panel,
  Config['fireMilestones']) expiran el mismo día. Crédito con `creditGift` + rollover
  (`vip-fire-<userId>-d<día>-<fecha>`); el requisito de cargas quedó reemplazado por
  el rollover (#122).
- **Bono instalación**: NEUTRALIZADO (#234) — el banner quedaba bajo el casino y
  pisaba el 100% de 1ª carga. `installbonus.js` oculta el banner y `claim()` es no-op.
  El único bono de bienvenida es el de 1ª carga (automático, con tope #285).
- **Link de acceso de un solo uso** (2026-08-03): el admin general o un DEPOSITOR
  generan `?acceso=<token>` para un cliente (`POST /api/admin/users/:userId/access-link`,
  también desde el alta del panel; regenerar pisa el anterior). En `User` vive SOLO
  el sha256 (`accessLinkHash`). El canje (`POST /api/auth/access-link`, público +
  authLimiter) borra el hash EN EL MISMO findOneAndUpdate (single-use a prueba de
  carreras), fuerza `mustChangePassword` (salvo cuentas de LANDING) y emite el
  mismo JWT del login → la PWA (auth.js `tryAccessLink`, disparado en el arranque
  por app.js) guarda el token, limpia la URL del historial y `verifyToken()` abre
  el recuadro obligatorio de crear contraseña (estilo WhatsApp claro/oscuro; piso
  front: 8+ chars con letras y números). No hay botón de logout en la app
  (eliminado a pedido del owner).
  - **Flujo LANDING (`ir=casino`, 2026-08-19):** el canje además acepta
    `casino:true` en el body → el server genera el link SSO del casino
    (`girox.createSession`) y lo devuelve como `casinoUrl` EN LA MISMA respuesta.
    El front (`tryAccessLink`) abre el casino al instante con
    `VIP.ui.enterCasinoWithUrl(url)` — sin esperar `verifyToken`, que corre en
    paralelo y al completar deja el widget de chat de soporte ABIERTO a la
    derecha (`_casinoChatMount`, flag `_landingCasinoChat`). Si el SSO adelantado
    falla, la respuesta viene sin `casinoUrl` y el front cae al camino normal
    (`enterCasino()` → `POST /api/platform/session`).
- **Cambio de cuenta en el mismo celular (#252, 2026-08-28).** El widget del casino
  muestra "👤 Estás como X" + botón **"🔄 Cambiar de cuenta / Salir"** (`VIP.ui.casinoLogout`
  → `handleLogout`). `handleLogout` ahora también cierra el casino embebido
  (`closeCasinoFrame`, resetea `_casinoOpen`) y mata la sesión de 1girox del dispositivo
  (`_killCasinoSession`: iframe oculto con `GIROX_PLAY_LOGOUT_URL`). Toda carga del SSO pasa
  por `_loadCasinoUrlFresh(url)`: si se conoce la URL de logout, primero la navega en el
  iframe (borra la cookie de 1girox) y al `load`/1500ms carga el SSO. El canje del
  access-link cierra la sesión previa (socket/usuario) antes de asumir la nueva. **SSM
  opcional: `GIROX_PLAY_LOGOUT_URL`** (URL a la que navega "cerrar sesión" en 1girox); sin
  ella el SSO se carga directo (como antes) y se depende de que 1girox pise la sesión.
  Causa del bug: no había logout alcanzable en el formato casino → la gente cambiaba de
  usuario ADENTRO de 1girox (chat de A, casino de B), y al revés el login de la PWA no
  tocaba la cookie del iframe (casino de A, chat de B).
- **SLA demoras**: reloj en ChatStatus (`delayClockOnUserMessage`/`delayClockResolve`);
  responder (mensaje/comando/carga/retiro/CBU) o cerrar lo resuelve; sobre-umbral →
  ChatDelay. Reporte `GET /api/admin/chat-delays` (solo admin).

  **Cuentas hgcash múltiples (#347, réplica #223/#223b de CARGASGIROXactivo):** `Config['hgcashAccounts'] = { accounts: [{ key, label,
  tokenEnc, secretEnc, …Last4, accountId, accountName, cbu, alias, bank, titular, incomingEnabled }], activeKey, switchedBy/At, incomingMode }`,
  cifrado igual que antes; cada instancia lo descifra en memoria a los 8 s y cada **15 s** (`_hgAccounts`, `_hgActiveKey`, `_hgIncomingMode`).
  `Config['hgcashCredentials']` (una sola cuenta) se migra solo a `a1` la primera vez; panel > SSM (`HGCASH_API_TOKEN` / `HGCASH_WEBHOOK_SECRET`
  valen solo sin cuentas en el panel). La **ACTIVA** paga (`hgcashPay.setTokenOverride`), responde el saldo y define lo que ve el cliente
  (`_hgApplyActiveToConfigs` → `hgcash.accountName/cbu/accountId` y `Config['cbu']`). **TODAS reciben:** `_hgcashWebhookSecretEntries()` → el
  webhook acepta la firma de cualquiera y guarda por cuál entró en `BankMovement.accountKey`; `_comprobanteToOurBank` reconoce el CBU/titular
  de cualquiera que RECIBA. **Qué cuentas cargan solas:** `incomingMode 'all'|'active'` + `accounts[].incomingEnabled` → `_hgAccountReceives(a)`;
  `_hgMovementAutoOff(m)` da el motivo y el movimiento queda `pending` con `chargeError` (`hgcashMatchFromMovement` lo saltea,
  `hgcashMatchFromComprobante` no lo toma de candidato). **Cada pago recuerda su cuenta** (`PendingPayout.hgAccountKey`):
  `hgcashService` acepta `token` opcional en todas las llamadas y las consultas de estado/recibo pasan `_hgTokenFor(key)`; el pago recarga las
  cuentas antes de resolver (`_loadHgcashCredentials()`). Endpoints: `GET/POST /api/admin/hgcash/accounts`, `DELETE /:key`, `POST /:key/activate`,
  `POST /accounts/incoming-mode`, `POST /:key/incoming` (ver/rotar/modo/pausa: admin, depositor, withdrawer; credenciales: solo admin); legacy
  `POST/DELETE /api/admin/hgcash/credentials` siguen (escriben sobre la activa / borran todas). Panel: card "🏦 Cuentas hgcash (hasta 3)" en
  sección **🏛️ Bancos — Configuración** del panel (#348, debajo de Comandos, solo admin general; antes en Comandos → Banco automático); movimientos llevan `hgAccount {key,label,active}`.

## 6. Front-end: PWA cliente y panel admin

### PWA (`public/`)
- Namespace global `window.VIP` (`VIP.config`/`VIP.state` en config.js; módulos IIFE:
  auth, socket, chat, ui, refunds, fire, roulette, reviews, promobonus, notifications,
  withdraw, installbonus, notifsurvey, publisherwelcome, campaign, meta-pixel, apptest,
  app). El orden real de carga está en index.html (el comentario de app.js está viejo).
- **SW único**: `firebase-messaging-sw.js` (CACHE_VERSION se bumpea por release —
  ver el valor actual en el archivo) — FCM + caché: `/js/` y `/css/`
  stale-while-revalidate (deploy llega en la SIGUIENTE carga sin bumpear versión),
  `/app.js` y manifest network-first, API/socket nunca. `user-sw.js` es un stub de
  auto-desregistro (no volver a registrarlo).
- **Header del chatScreen** (2026-08-03): [botón Información | menú hamburguesa ☰].
  TODAS las acciones (referidos, soporte con ícono de auricular, notificaciones,
  instalar app, canal, configuración, logout) viven en el desplegable `#mainMenu`
  DENTRO del `<header>`. ⚠️ Los IDs de los botones son los históricos — el JS los
  cablea por id; el inline de FCM reescribe el innerHTML de `#notificationBtn`.
- **Barra de escribir estilo WhatsApp** (réplica de foto del owner): íconos SVG de
  trazo fino sin fondo (`.wa-icon-btn`) — tarjeta = CBU, cámara = foto — + send
  verde. El fueguito NO va ahí: vive en la cabecera del chat (`.fire-topbar-btn`
  en `.chat-topbar`, ids fireBtn/fireStreak intactos). Modo oscuro vía `body.wa-dark`.
- **FCM**: todo el manejo real (getToken 3 tiers, refresh, register-token) está en el
  INLINE de index.html; `window.sendFcmTokenAfterLogin` del inline pisa a propósito la
  de notifications.js. Firebase config duplicada en index.html Y en el SW (cambiar
  ambas). iOS: push solo en PWA instalada.
- SPA sin router: `#loginScreen`/`#chatScreen` + modales. **Modo invitado (#288):** sin
  sesión no se ve `#loginScreen` sino el overlay del casino con el sitio público de 1girox
  y el `.login-box` MUDADO adentro del widget (`enterCasinoGuest` / `_guestExit` en ui.js;
  el overlay baja a z-index 9000 para que los modales queden arriba). Estado de login en globals
  `window._loginMode` etc. Interceptor global de fetch (auth.js) reabre el modal
  obligatorio ante 403 MUST_CHANGE_PASSWORD.
- Server-side rendering mínimo: `renderIndexHtml` reemplaza placeholders
  (`__META_PIXEL_ID_PLACEHOLDER__`, `__VIP_PUBLIC_BASE_URL_PLACEHOLDER__`,
  `__VIP_CAMPAIGN_CODE_PLACEHOLDER__`) con cache en memoria por proceso.
- **Comunidad de Telegram (link del canal):** se configura en panel → Comandos →
  card "📣 Comunidad / Canal de Telegram" (`communityConfig.channelUrl`; lectura
  `GET /api/config/community` + redirect `GET /go/comunidad`). En el front lo aplica
  `chat.js._applyCanalUrl` a TRES lugares: pill del header + ítem del menú ☰ (dashboard
  viejo, tapado por el casino) y, desde #270, la fila **"📣 Unite a la Comunidad"**
  del widget "Cargas Automáticas" (`#casinoCommunityRow`, ui.js
  `_applyCasinoCommunity`): SIEMPRE visible, href estático `/go/comunidad` que chat.js
  pisa con el link directo cuando la config llega (`VIP.state.communityChannelUrl`).
- **Botón CASINO** (`#plataformaBtn` → `VIP.ui.enterCasino()`): login único contra
  1girox. Ver la trampa del pop-up blocker en §4.9. El modal de acceso manual sigue
  existiendo, pero **sólo como camino de respaldo** cuando el SSO falla.
- **Widget "Cargas Automáticas" sobre el casino — tamaño (#300 → #342):** `#casinoChatDrawer` es
  un panel absoluto dentro de `#casinoOverlay`, anclado al cuadrante de la burbuja. Alto:
  `_applyDrawerHeight` (ui.js) = `localStorage vip_widget_h` (lo que el cliente dejó; la PRIMERA
  apertura del dispositivo lo descarta y abre al máximo — marca `vip_widget_opened`,
  `_drawerFirstOpen`, #345) o el default
  del dispositivo (`_drawerDefaultH`: celular ≤ 640px → TODO el alto disponible y ancho
  `100vw − 32px`; escritorio → 600px / 72% del alto, 380px de ancho), siempre acotado por
  `_drawerMaxH` = `innerHeight − 32 − safe-area` (padding real del overlay). Se re-aplica en cada
  `resize`/`orientationchange` mientras está abierto. Se cambia arrastrando el agarre de arriba
  (`#casinoDrawerGrip`, con texto "↕ Arrastrá…"; doble toque = default) o con el botón ⤢/⤡ del
  header (`casinoToggleSize`). Pista una vez por dispositivo (`vip_widget_resize_hint`) como
  globito en el overlay. ⚠️ El toast global (`.toast`, z-index 26000) queda TAPADO por el overlay
  del casino (99999): avisos dentro del casino van como elementos del overlay, no `showToast`.
  La tarjeta del CBU (`casinoBotGo('deposit')`) muestra el recuadro ALIAS **solo si hay alias
  cargado** (`_cbuAliasOf`; `#botCbuAliasBox` se oculta en `doRefresh`).
  Cierre SIEMPRE a mano (#343): ✕ roja del header (`#casinoCloseBtn`) y "🎰 Cerrar y jugar" en el
  pie, ambos `toggleCasinoChat()` (oculta el panel y vuelve a mostrar la burbuja).
- Duplicados front/back a mantener sincronizados: mínimo retiro $4.999, bono $5.000,
  `VIP.config.PLATFORM_URL` = `https://1girox.com` (respaldo del SSO; también aparece
  hardcodeada en los mensajes `/sys_deposit*`, `/sys_bonus` y `/sys_welcome` sembrados
  en `initializeData()`), defaults de % de reembolso.
- **Perfil del jugador** (recuadro USUARIO → `VIP.refunds.showProfileModal`): nivel
  VIP con barra de progreso + botón de rakeback semanal + reembolsos por período
  (solo %) + escalera completa (viene de `GET /api/vip/status`, no se duplica). El
  rótulo del recuadro muestra la medalla del nivel (`updateDashVipBadge`).

### Panel admin (`public/adminprivado2026/`)
- `admin.js` (~14k líneas), auth mixta: login → Bearer en memoria + cookies httpOnly;
  `checkAdminSession()` (`GET /api/admin/me`) restaura sesión al recargar.
- Roles: admin ve todo; depositor (abiertos/cerrados); withdrawer (solo Pagos);
  comunidad (abiertos/cerrados/comunidad); **publisher_admin tiene vista propia**
  (`#publisherAdminSection`, early-return en setupRoleBasedUI, funciones `pa*`).
- Chat: `renderConversations` con coalescing rAF + delegación de eventos (#91);
  `selectConversation` → `loadUserInfo` → banners (bloqueo, fraude/multicuenta,
  fueguito 30%, tags/notas, payout pendiente con botones pay/other-bank/cancel/
  dismiss/sync, promo bonus). Races protegidas por `activeConversationId` +
  AbortController — **no romper ese patrón**. La cabecera muestra el nivel VIP del
  cliente (`user.vipLevelInfo`, resuelto por el backend) y la tabla de Usuarios la
  medalla junto al nombre.
- **Nombres legacy en la API de campañas** (deuda a propósito para no romper el panel):
  el body sigue mandando `jugayganaPassword` y el endpoint se llama
  `POST /api/admin/campaigns/:code/test-jugaygana-creds`, pero adentro se guarda y se
  prueba `giroxApiKey` (el panel valida que empiece con `pk_`). La respuesta del listado
  expone `hasJugayganaCreds` mapeado desde `hasGiroxKey`. El "probar login" ya no
  loguea: consulta un jugador inexistente — 404 = key válida, 401 = key rechazada.
- `admin-sw.js` (v24, scope /adminprivado2026/): network-first no-store para el shell.
- Servido por handlers propios con cache en memoria (`readFileCached`) + ADMIN_HOST
  check opcional; el catch-all bloquea todo otro path bajo /adminprivado2026/.
- Secciones "Automatización" y "Estrategia de bonos" están marcadas "No se usa" en el
  sidebar pero siguen funcionales (candidatas a limpieza con el owner).
- La sección "Base de Datos" fue ELIMINADA por completo (2026-07-09): era inalcanzable.

## 7. Motores automáticos / crons (todos `setInterval` en server.js — corren en CADA instancia)

| Motor | Frecuencia | Estado | Idempotencia |
|---|---|---|---|
| `_runNotifRulesEvaluator` (reglas push) | 5 min | activo (reglas refund/tier inertes: PlayerStats no portado) | lastFiredAt + ventana |
| `_runEncuestaTick` | 5 min | pushes sí, **bonos apagados** (`bDays=[]`) | EncuestaFire.slotKey único |
| `_runInactividadTick` | 6 h | **APAGADO** (`INACTIVIDAD_DISABLED=true`) | InactividadFire.fireKey único |
| `_runBonusStrategy` | 10 min | **APAGADO** (`BONUS_STRATEGY_DISABLED=true`) | step en StrategyEnrollment |
| `_runDueSchedules` (ScheduledNotif) | 60 s | activo | lastRunAt |
| `_pollPayingPayouts` | 45 s | activo (confirma pagos si el webhook no llegó) | handlePayoutStatusWebhook idempotente |
| `_runStaleComprobanteSweep` | 60 s | activo (comprobante sin carga a los `HGCASH_STALE_MIN` min → chat a Abiertos) | claim atómico `Comprobante.staleAlertedAt` + sólo post-boot |
| `_runVipTick` (niveles VIP) | 30 min | activo (se apaga desde el panel: Config → "Niveles VIP", flag `vip_levels_disabled` en Config, SOLO admin general — sin cache a propósito para que aplique al instante en todas las instancias) | buckets con `$set` idempotente + bono con reference `vip-lvl-*` (la plataforma dedupe) |
| `_runVipSweepCheck` (sweep VIP) | 1 h (corre a las 05 ART) | activo | claim atómico por día en Config (`vip_sweep_day`) → instancia única |
| `_runFcmPrune` | 24 h | activo | flag anti-overlap en memoria |
| `fbAdsWebhook.startWorker` | 5 min | activo | nextRetryAt |
| Limpieza mensajes >3d | 6 h | activo (red de seguridad del TTL) | deleteMany |
| `_processNotifBatchQueue` (lotes con regalo) | 45 s + kick al crear | activo | claim atómico por destinatario (`delivery:null → 'sending'`), reference `vip-nbatch-*` |
| `_expireDailyRoulettePct` | 15 min (+ lazy en claim/status) | activo — vence el % EXTRA de la ruleta diaria a las 24 h (#305) | update condicional, idempotente |
| `_runMonthlyReferralPayout` | 1 h (+5 min tras el arranque) | activo — paga referidos del mes anterior el día 1 (#307) | Config `referral_autorun_<YYYY-MM>` con `$setOnInsert` → una sola instancia; servicio incremental |
| `_sharedSyncTick` (registro compartido entre apps) | 60 s | **inerte** con `featureFlags.sharedLedger` apagada o sin `BANK_SHARED_URI` (#369, §13) | `BankMovement.sharedSync` condicional + `_id` único en la base común |
| `_sorteoTick` (sorteos: puntos, tickets, huellas y revelados) | 1 h (1ª a los 3 min) | **inerte** con `featureFlags.sorteos` o `Config['sorteos'].enabled` apagados (#360) | lock con dueño `Config['srtlock_tick']` (descansa 50 min) + índices únicos de `SorteoTicket` + escrituras condicionales de `Config['sorteodraws']` |
| `_sorteoNudgeTick` (aviso semanal de sorteos) | 10 min (actúa lunes 10/12/19 h ART) | **inerte** con la función apagada (#360) | lock + `Config['sorteonudgelast']` por día/franja; sale como lote (`_createNotifBatchFromBody`) |

Migraciones one-shot: patrón flag en Config (`migration_*_done`) en `initializeData()`.
El backfill de `usernameLower` corre en CADA arranque (idempotente) y setea
`_usernameLowerReady`.

## 8. Convenciones importantes

- **Mensajes automáticos al usuario** → `renderSystemCommand(name, fallback, vars, opts)` y
  sembrar el comando en `systemCmds` de `initializeData()`. Respuesta VACÍA en el panel
  = "no enviar" (null). Variables: montos como `${amount}` en el template y se
  reemplaza `{amount}` (el `$` queda como signo); texto como `{username}` sin `$`.
  Variables globales (#281): `{rollover}` / `{rollover_txt}` (rollover efectivo del
  panel); con `opts.bonus:true` la frase se agrega sola si el comando no la tiene
  (`{rollover_off}` la evita). `applyRolloverVars()` para los mensajes armados a mano.
- **Copy de referidos al cliente** (#314): hablar de "comisión del X% por la actividad
  de tus referidos", NUNCA "de lo que pierdan" / "pérdida neta" (decisión del owner:
  queda chocante; el paquete del gemelo lo decía y se adaptó en #317). El % en JS sale de
  `VIP.ui._rwRefPct()` / `_rwRefPctTxt()` ("hasta el X%" con niveles) o del dashboard; en
  HTML estático NO poner número (se desactualiza).
- **Identidad**: `user.id` (uuid), no `_id`. Username case-insensitive →
  `findUserByUsernameCI` (indexado + fallback), NUNCA regex nuevo.
- **periodKey**: `YYYY-MM` (referidos y VipWagerMonth); RefundClaim usa
  `weekly:YYYY-MM-DD` / `monthly:YYYY-MM` / `rake:YYYY-MM-DD` (lunes de la
  semana del rakeback VIP) / `daily:YYYY-MM-DD` (día reembolsado — el diario se
  eliminó el 2026-08-07 y volvió el 2026-09-24, #297).
- **Montos 1girox: PESOS.** Se envían tal cual (2 decimales), y los balances y el netwin
  del panel vuelven en pesos. **NO multiplicar ni dividir por 100** — el ×100 de
  centavos era de JUGAYGANA y ya no existe.
- **Toda operación de plata lleva `reference`** estable y persistida (§4.4). Reintento
  ⇒ MISMA reference. Chequear `result.duplicate` antes de dar un pago por bueno.
- **Todo lo fire-and-forget** (tracking, comprobantes, fanout, SLA) va en try/catch y
  JAMÁS frena la respuesta al cliente — mantener ese patrón.
- **Crédito de plata al cliente = RESERVAR ATÓMICO ANTES de acreditar** (nunca acreditar
  y limpiar el flag después → TOCTOU/doble cobro). Patrón: `findOneAndUpdate` con guard
  del flag (ruleta, bono instalación, fueguito claim-reward) o `create` con índice único
  (reembolsos). Si el crédito falla, revertir la reserva. Ver #96.
- **Endpoints muertos**: se eliminan con comentario-lápida y rollback `git revert`.
- **Validación local**: sólo `node --check` (no hay node_modules en Tails).

## 9. Trampas / "no rompas esto"

- **DOS `connectDB`**: el real es `config/database.js`; el de `src/models/index.js` NO
  se usa. No definir schemas en config/database.js.
- **Referidos (#317)**: DOS funciones con nombre parecido — `referralTierService.
  resolveReferralRate(user)` (la que PAGA: override > niveles > plano) y
  `utils/referralRate.resolveReferralRate()` (= `refreshReferralRateFromCommand`, solo relee
  el % plano del comando). Para plata o copy, SIEMPRE la del servicio de niveles. El
  `/api/referrals/dashboard` consulta 1girox por referido con cargas (cache 15 min, tope 60):
  no llamarlo en el arranque del cliente en modo casino (solo el popup 1× cada 24 h / el
  modal). `/api/referrals/admin/activity` NO consulta 1girox. Nada de premios en plata por
  cantidad de referidos.
- **Secrets por SSM**: no leer `process.env.X` al require; lazy getters. Los módulos
  `girox*` ya siguen ese patrón (getters + cliente HTTP on-demand); los 4 clientes
  viejos congelaban `process.env` en consts de módulo — no copiar ese patrón.
- **Código muerto de JUGAYGANA**: `jugaygana.js`, `jugaygana-movements.js`,
  `jugayganaService.js`, `jugayganaPublisherSessions.js`, `referralRevenueService.js` y
  `jugayganaUserLinkService.js` siguen en el repo pero **nadie los importa** (sólo se
  importan entre ellos y desde `scripts/_archive/`). Están para revertir. No agregarles
  llamadas nuevas ni "arreglarlos".
- **Montos en PESOS** — el ×100 murió con JUGAYGANA (§8).
- **`reference` = plata** (§4.4): repetida entre operaciones distintas ⇒ la segunda NO
  se acredita (vuelve `duplicate:true`); cambiada entre reintentos del mismo pago ⇒ se
  paga dos veces. La del reembolso sale del **periodKey**, no del RefundClaim.id (si
  saliera del id, el reintento tras un fallo falso pagaría doble).
- **Retiros: validar contra `available`, no `balance`** — el rollover está activo en
  1girox y parte del saldo puede estar bloqueado (§4.5).
- **Regalos = `creditGift` (bono), NUNCA `depositToUser`** (#266, §4.5). Unificar con el bono activo (#355) o caer a
  depósito+multiplier lo decide `creditGift` solo. El monto local del regalo es SIEMPRE el pedido (nunca
  `result.mergedTotal`); la Transaction lleva `..._giftMeta(result)`. Flujos
  que NO son bono (comisiones, devoluciones de retiro) → `ignoreGlobalRollover:true`.
- **Rate limit 60/min es POR INSTANCIA** (`GIROX_MAX_RPM`, default 55): con N instancias
  el techo real es N×55. Si aparecen 429, BAJAR el valor (§4.3).
- **El netwin sale de la Partner API** (`getPlayerStats` / batch, por username, §4.6) y
  es **sólo casino** (`GIROX_NETWIN_SCOPE`). `giroxUserId` ya no bloquea nada.
  ⚠️ `netwin` POSITIVO = el jugador PERDIÓ.
- **Message TTL 3 días; Transaction permanente.** Snapshot en ChatDelay por eso.
- **ChatStatus se crea con actividad**, no al crear el usuario.
- **Atribución de publicista** se fija al registrar; el login NO la cambia. El referido
  (`?ref=`) tiene prioridad sobre publicista en el front.
- **publisher_admin**: endpoint nuevo para ese rol ⇒ sumarlo a
  `PUBLISHER_ADMIN_ALLOWED_PATHS`.
- **`adminMiddleware` deja pasar 4 roles** — todo endpoint sensible re-chequea
  `role==='admin'` explícito (patrón #80; los CRÍTICOS ya están cerrados).
- **Tope 30% en bonos automáticos** (owner 2026-07-08): cap de lectura en
  `_getActivePromoBonus`, validaciones ≤30 en configs, plantillas bono_50/100
  eliminadas + guard en `_runStrategyLaunch`. Los botones manuales +50/+100 del modal
  de depósito QUEDAN (herramienta del agente).
- **Multi-instancia**: crons corren en cada instancia — la idempotencia vive en los
  índices únicos (slotKey, fireKey, chargeKey, userId+dateKey) — ahora reforzada por la
  `reference` de 1girox del otro lado. No dropearlos. La blacklist JWT de
  src/middlewares/auth.js, `generalLimiter` y el limitador de RPM de `giroxService` son
  por-instancia.
- **USERS_LIST_FIELDS** (`GET /api/admin/users`) y la proyección de
  `AUTH_USER_FIELDS` (authMiddleware): campo nuevo consumido ⇒ sumarlo al select.
- **onclick inline** en panel y PWA dependen de `window.*` — no renombrar exports sin
  actualizar los strings. En `renderUsers` las comillas SIMPLES del onclick con JSON
  son a propósito.
- **CACHE de assets por proceso** (`readFileCached`, `_indexHtmlBase`,
  `_adminHtmlRendered`): index.html/admin.js/css se leen 1 vez por proceso — cambios
  llegan con el redeploy (que reinicia). No agregar contenido dinámico por-request al
  HTML sin pasar por `renderIndexHtml`.
- **Firebase config duplicada** (index.html + firebase-messaging-sw.js) y VAPID key en
  el inline: cambiar en ambos lados.
- **`Campaign.hasGiroxKey` es un espejo** de `giroxApiKey` (que es `select:false`):
  cualquier camino que escriba o limpie la key TIENE que actualizar el booleano, o el
  panel muestra el badge equivocado.
- **CSP del casino embebido (#346):** el `frame-src` se arma con `_buildCspHeader(extra)`; el dominio de
  `/sys_casino_url` entra por `_setCasinoFrameOrigin`. Un dominio de casino nuevo que no pase por ahí deja el
  iframe en blanco. No volver a una CSP `const`.
- **Trampa del pop-up blocker en el botón CASINO**: la pestaña se abre ANTES del fetch,
  dentro del gesto del usuario. Mover el `window.open` después del `await` rompe el SSO
  en mobile (§4.9).
- **`GET /api/movements` quedó sin backend**: la Partner API no expone historial de
  apuestas/movimientos, así que `girox.getUserMovements()` devuelve siempre
  `not_supported` (explícito a propósito, para fallar claro en vez de con un TypeError).
  El endpoint responde 400. Si alguien lo necesita, hay que pedirlo a 1girox o sacarlo.
- **`_communityRecommendCard` (roulette.js)**: feature pedida por el owner que nunca
  se conectó — lee `VIP.state.communityLink*` que nadie setea (el wiring real de
  comunidad es `loadCommunity()` inline → `/api/config/community`). Es MEJORA
  PENDIENTE (reconectar seteando VIP.state desde loadCommunity), no código muerto.
- **`checkUsernameAvailability` (PWA)**: existe pero no se dispara — mejora pendiente.
- **vercel.json es un artefacto** de un deploy anterior; el deploy real es AWS EB.
- **Env DB_PASSWORD ya no se usa** (sección Base de Datos eliminada 2026-07-09).
- **La landing NO la sirve EB: la sirve VERCEL.** La carpeta `landing/` de este repo es la
  raíz del proyecto de Vercel `girox-nard-onuevoo-w4of` (dominios `grupogirox.com` y
  `girox-nard-onuevoo-w4of.vercel.app`, cuenta `ro-bersantino`); se publica sola con cada push
  a `main`. La landing llama al backend por CORS (`API_BASE_DEFAULT` en `landing/index.html`).
  Todo lo que sea "comportamiento de la landing" va en `landing/` (HTML o `landing/vercel.json`),
  NUNCA en rutas `/landing/` de `server.js`: por ahí no entra nadie.
- **Landing solo accesible desde Argentina (#326 → #331, 2026-10-17)**: `landing/vercel.json`
  manda `/(.*)` a `/blank.html` (vacía, status 200) cuando el header `x-vercel-ip-country`
  (lo pone Vercel por IP en cada request) no es `AR` (condición `missing` con value). Está en
  formato `routes` con la regla ANTES de `{"handle":"filesystem"}`: en `rewrites` no funciona
  porque Vercel sirve el archivo existente (`index.html`) antes de evaluar la regla. Objetivo:
  que los bots de otros países no ensucien el tracking. El middleware `/landing/` de `server.js`
  con `geoip-lite` (#326) quedó pero sólo cubre esa ruta en EB (nadie la usa). ⚠️ Los crawlers
  de Meta (revisión de anuncios / preview) vienen de EE.UU. y ven la página vacía: si Meta
  rechaza anuncios por eso, agregar excepción por user-agent en el mismo `vercel.json`.

## Bono general de carga (#359, réplica #267/#268/#270/#270b de BUFFALOGIROX)

`Config['generalDepositBonus'] = { enabled, pct, capArs, excessPct, untilDate, rolloverX, maxBalanceArs }` →
`getGeneralDepositBonusConfig()` (`active` = prendido + % > 0 + antes del fin del día `untilDate` en hora argentina;
sin fecha válida NO está activo). Default APAGADO. Panel: COMANDOS → card "🎉 Bono general de carga" (`loadGeneralDepositBonusCfg` /
`saveGeneralDepositBonusCfg`), `GET/POST /api/admin/general-deposit-bonus` (GET staff del panel; POST solo `role === 'admin'`; el
POST valida fecha real, ≤ 92 días, % 1–200, tope ≤ $100.000.000, excedente ≤ %, rollover contra `bonus.multipliers` de 1girox).
- **Monto:** `_generalBonusAmount` = `pct` hasta `capArs` (0 = sin tope) + `excessPct` del resto, redondeo hacia abajo.
- **Decisión:** `_generalBonusFor(user, monto, competing)` NO reserva nada. `competing` = el bono que la carga ya iba a llevar.
  Ajusta el monto a `bonus.fixed_min/fixed_max` de `girox.getPlatformConfig()` (un bono fuera de rango hace que 1girox rechace la
  carga ENTERA): debajo del mínimo ⇒ sin general; arriba del máximo ⇒ recorte. Solo si gana (`> competing`, empate = queda el otro)
  mira el saldo (`maxBalanceArs` > 0; `girox.getUserBalance(...,{fresh:true})` con tope `GENERAL_BONUS_BALANCE_TIMEOUT_MS` = 3 s;
  saldo ≥ tope ⇒ sin general; sin respuesta ⇒ va CON el bono + nota) y valida el rollover propio (no permitido ⇒ el de siempre).
  Devuelve `{ amount, pct, mult, rule, skippedNote, uncheckedNote, rangeNote }`; las notas las emite el llamador con la carga acreditada.
- **Carga manual (`/api/admin/deposit`):** `competing` = el bonus que tipeó el cajero, o el automático reservado por la cadena
  (ruleta bienvenida → diaria → 1ª carga → historia → lote) o, si no se reservó lote, `_peekAutoPromoAmount` (% de un lote vigente
  sin reservarlo; solo consulta la base si el general está activo). Si gana el general: se REVIERTEN las reservas
  (`revertWelcome/DailyRoulettePercent`, `revertStoryBonus`, `revertAutoPromoPercent`) y la carga va solo con el general. ⚠️ La 1ª carga
  NO se revierte (#359b): se retiene (`_fcbHeldByGen` / `_fcbHgHeld`) porque `revertFirstChargeBonus` también reabre la ruleta de
  bienvenida (#286) y el cliente cobraba un segundo regalo de bienvenida; solo se revierte si la CARGA falla (no si falla solo el bono).
  Si el bono que tipeó el cajero perdió, no se crea su Bonificación "incluida en depósito"; con el general no se marca usada la ruleta del
  "bonus manual", ni la PromoBonus del cliente, ni el premio del fueguito. Aplica a TODA carga manual (también "sin transferencia").
- **Carga automática (`hgcashAutoCarga`, hgcash y Finpro):** igual, con `competing` = el bono reservado (o el lote peek). Multicuenta
  por banco (`_dupBank`) ⇒ sin general.
- **Rollover:** `mult` null ⇒ `getGiroxBonusMultiplier()` (y el global lo pisa como siempre); con número ⇒ `bonusMultiplier: mult` +
  `ignoreGlobalRollover:true`, y el mensaje al cliente lo informa (`applyRolloverVars(text, { rolloverX })`, `buildRolloverVars(forceX)`).
- **Registro:** Bonificación propia `_recordAppliedBonusTx({ kind:'general_deposit' })` → `metadata.source:'general_deposit_bonus'`
  (etiqueta "🎉 bono general de carga" en Transacciones) + nota interna "🎉 BONO GENERAL …" que dice a qué bono reemplazó.
- ⚠️ Decisiones del owner (BUFFALOGIROX, 2026-12-04), quedan así: un general con rollover sobre un bono activo PISA lo que quedaba
  del anterior (lo hace 1girox); el general se aplica a toda carga manual. Si el general le gana al bono de 1ª carga, ese se pierde
  (la carga siguiente ya no es la primera). Sin cartel en la PWA: el cliente lo ve en el mensaje de la carga.
- **Apagar** (`POST` con `enabled !== true`) guarda `enabled:false` con la config vigente SIN validar nada (nunca falla, #359b); al
  guardar prendido, el rollover se valida con `getPlatformConfig({ force: true })`. Botón Guardar solo visible para `role === 'admin'`.
- **Carga automática acreditada con error local** (`charged` ya en true): el movimiento pasa a `auto_charged` + `chargeError`
  "ACREDITADA …" (no `needs_review`, que se podría volver a cargar) + nota "NO la cargues de nuevo"; el cierre diario lo marca (#359b).
- Test: `node scripts/test-general-bonus.js`.

## Cronograma de campañas programadas (#327, réplica del #190 de AUTOREEMBOLSOSjygactivo)

- **Modelo `ScheduledCampaign`**: `payload` = body exacto del POST de lotes, `parts[]` (tandas con
  `runAt`/`status`/`usernames`/`batchId`), `paused/cancelled`. Estado de la campaña derivado al leer.
- **`_createNotifBatchFromBody(body, user)`**: el cuerpo del `POST /api/admin/notif-batches` (stub de
  `res` → `{http, body}`). El endpoint y el programador llaman a la misma función: toda validación o
  efecto nuevo del lote va AHÍ.
- **Motor `_schedTick`** (setInterval 60 s en cada instancia): claim posicional
  `parts.$.status scheduled→sending`, crea el lote, marca sent/error; tanda colgada >15 min → error.
  Tandas: audiencia resuelta una vez y repartida sin repetir; cada tanda = lote `list`.
- **Rutas** `/api/admin/cronograma*` (+ `/api/admin/cronograma-report?month=`). `/api/admin/campaigns`
  es de publicistas: no reusar.
- **Rangos de audiencia**: `audienceDaysMax` / `dateFrom`+`dateTo` en `_resolveNotifBatchSegment` (3 bases).
- **Panel**: sección 📅 Cronograma (calendario, lista con acciones, edición, comparativo semanal) +
  bloque "📅 Cuándo sale" en el formulario del lote.
- **#329 (réplica #191):** `kind:'push'` en ScheduledCampaign = aviso del compositor, enviado por
  `notificationRoutes.sendBatchPush` (wrapper de `POST /api/notifications/send-batch`) en chunks;
  `manual:true` = envío a mano registrado por `setPushLogHook`. El `GET` del cronograma suma lotes
  enviados a mano y ocurrencias de ScheduledNotif como ítems de sólo lectura.
- **#330 Fichas de lote con RECLAMO:** `NotifBatch.claimRequired` (true en todo lote fichas +
  por tiempo). El motor no acredita; el cliente reclama con `POST /api/gift/claim` (lista en
  `GET /api/gift/pending`). PWA: `public/js/promobonus.js` pinta la card en `#giftClaimCard`
  (home), `#rwGiftsBox` (hub PREMIOS) y `#giftPendingBox` (modal de código). Un lote de fichas
  nuevo que quiera acreditar directo tiene que pasar por `_notifBatchFichasAfterClaim` igual.
  ⚠️ La card dorada SOLO aparece si el cliente tiene un regalo pendiente (lote fichas por tiempo,
  vigente, creado con el #330 ya desplegado; los admins ven `[]`). **#332:** el hub PREMIOS tiene
  además una card fija "🎟️ ¿Tenés un código de regalo?" → `openWelcomeCodeModal()` (modal
  "Reclamar Bono con Código": lotes por código, código de bienvenida y lista de regalos). Antes
  ese modal sólo se abría desde el menú ☰ del dashboard viejo (tapado por el casino). El modal
  se fuerza a `z-index 2147483000` al abrir (igual que `#referralModal`): `.modal` es 10000 y
  quedaba debajo del casino (99999) y del hub (2147482900). **#333:** el mismo cartel va también
  en el inicio del asistente (siempre visible, clase `.gift-code-cta` con brillo pulsante) y ahí
  `promobonus.js` pinta además los regalos pendientes en `#giftClaimHome` (en modo casino el
  `#giftClaimCard` del dashboard viejo no se ve).

## 10. Interruptores de funciones y modo de registro (#337, réplica de PICAROJA30 vía CARGASGIROX #208)

- **`src/services/featureFlags.js`** — `Config['features']` = `{ datosIa, fraudRadar, notifCenter, autopilot,
  stories, legacyNotifs, sorteos, dniCbu }` (`sorteos` = #360, §10.4; `dniCbu` = #361, §12), **todo `false` por default**, cache 30 s por proceso. `isOn(name)`, `getAll()`,
  `set(patch, by)`. Rutas `GET/POST /api/admin/features` (POST solo admin general). Hooks `onFeaturesChanged(fn)`
  en server.js (p. ej. limpiar lo que una función programó al apagarla). Panel: COMANDOS → "🧩 Funciones" (salvo las de BANCO,
  `featureFlags.BANK_KEYS`: esas en 🏛️ Bancos — Configuración → 🔌, #362); los
  `.nav-item[data-feature]` se esconden si el flag está OFF (`applyFeatureNav`). Regla: **toda función replicada de
  PICA ROJA consulta su flag** en sus rutas (responder 404 `FEATURE_OFF` / `{ok:false, off:true}` apagada) y al
  principio de cada cron.
- `legacyNotifs` = el sistema automático anterior de esta página (reglas `NotificationRule`, encuesta, estrategia
  programada `ScheduledNotif`). Los envíos manuales (compositor, lotes, cronograma a mano) no dependen de él.
- **Registro:** `Config['registrationMode']` `'open'|'invite'` (`getRegistrationMode`, `_inviteOnlyBlocks`). En
  `invite`, `/api/auth/register` y `/api/auth/send-register-otp` → `403 INVITE_ONLY` salvo código de referido real o
  campaña activa. Aviso `/sys_register_invite`. **`GET /api/config/access`** (público, `no-store`) publica
  `registrationMode`, `registerInviteText`, `features.stories` y `features.sorteos` (#360); `auth.js` lo pide al cargar, pone `body.reg-invite`
  y dispara `document` → `vip:access-config` (detail = la respuesta) para los módulos que arrancan después.

### 10.1 Alertas de estafa y Datos IA (#338)

- **Alertas de estafa:** `src/services/fraudRadar.js` (`scan(deps,{days})`, `caseFile(deps,userId)`, `RULES`). Rutas
  `/api/admin/fraud/alerts|case/:id|review/:id`, gate `_fraudGate` (flag `fraudRadar` + admin general). Campos de
  `User`: `fraudFlags`, `fraudNotes`, `fraudReview{status legit|watch|null,by,at,note}`, `lastDevice`, `deviceIds`.
  Un cliente `legit` no vuelve a aparecer. Usa `PendingPayout`, `BankMovement`, `Transaction` y las stats batch de 1girox.
- **Datos IA:** `src/services/datosIaService.js` (`analyze`, `compare`, `project`, `review`, `dailyRetained`,
  `dayTotals`, `dateKeyART`; cache 5 min por proceso), modelos `AppSession` (TTL 180 d) y `DatosIaSnapshot` (TTL 2 años).
  `app.use('/api/admin/datos-ia')` = flag `datosIa` → admin general → clave (`Config['datosIaPinHash']`, header
  `x-datos-pin`, 423/429). Config: `datosIaPinHash`, `usdtRate`, `adSpend`, `adSpendTotal`, `otherPageStats`,
  `projectionCalibration`. `_diaPromoConfig` lee `getFirstChargeBonusConfig`, `getRefundTiersByPeriod` y
  `getDailyRouletteConfig` (instalar = 100 % fijo). `POST /api/activity/ping` (cualquier rol logueado) arma las
  sesiones y escribe `lastDevice`/`deviceIds`; apagado ⇒ `{ok:false, off:true}`. Cliente: `public/js/activity.js`
  (modo = `vip_deposit_mode`) + `window.VIP_DEVICE` (index.html).

### 10.2 Historias (#339)

- Modelo `Story` (`src/models/Story.js`; `autoKey` único sparse, `mediaData` y `autoImg` con `select:false`; vencen
  por `expiresAt` pero quedan en el panel). `User.storyBonus`.
- Rutas cliente: `GET /api/stories/public` (sin sesión), `GET /api/stories/active` (`off:true` si está apagado),
  `POST /api/stories/:id/view|click|react`, `GET /api/stories/:id/auto.svg|media`, `POST /api/stories/:id/claim-bonus`,
  `GET /api/stories/bonus`. Admin: `/api/admin/stories*`, `/api/admin/stories-autopilot*` (admin general). Gate `_storiesGate`.
- Motor: `_storyAutoTick` (5 min), `_storiesRepeatTick` (1 h); plan del día = `storyAuto.planDay(dayKey, matches, ctx)`
  (`ctx.firstPct` = bono de 1ª carga si está prendido); fotos = `storyImage.renderSvg(spec)` servidas en `/auto.svg`
  (CSP estricta). `STORY_IMG_VER` fuerza rearmar las fotos. Config: `storiesConfig`, `storyAutoMatches`,
  `storyGamesSnapshot`, `storyAutoDiag`.
- **Bono de historia en la carga:** `claimStoryBonusPercent` / `revertStoryBonus` / `settleStoryBonus` encadenados en
  `POST /api/admin/deposit` y en `hgcashAutoCarga` con la prioridad ruleta > 1ª carga > historia > lote (Transaction
  'bonus' con `metadata.source 'story_bonus'` vía `_recordAppliedBonusTx`). Un flujo de carga nuevo tiene que repetir
  la cadena (acá no hay un `_settlePendingBonuses` central).
- PWA: `public/js/stories.js` (`VIP.stories = {init, load, loadPublic, open, openById, claimBonus, close, …}`), botón
  `#navHistorias` (header), anillo `#lgStoriesRing` (ingreso, lo dispara `auth.js` con `features.stories` de
  `/api/config/access`), visor `#storyViewer`; CSS en `chat.css` y `login.css`. El SW reenvía `data.url` de la push
  (`vip-open`) y abre esa URL si la app está cerrada.

### 10.3 Centro de avisos y piloto automático (#340)

- **Audiencia de lotes:** `_resolveNotifBatchAudience` = wrapper (`appOnly`, `monthlyCap`, `dailyCap`, `rotGroup`) sobre
  `_resolveNotifBatchAudienceBase`. `NotifBatch.giftType 'none'` = sólo aviso (ya existía, #264). Preferencias: `User.notifPrefs`
  (`prefsFilter` en notificationService; `sendPushIfOffline` mira `data.kind`). Fatiga ⇒ `/api/activity/ping` la resetea.
- **Recorrido:** `retentionJourney.{classify,pickStep,render,batchBody}`; motor `_journeyScan`/`_journeyTick`; panel
  `/api/admin/notif-center` (GET/PUT/run). Config `notifCenter {monthlyCap, journey, refundReminder}`, `journeyTuning`, `journeyLast`.
- **Avisos del reembolso:** `_refundRemindPlan/_refundRemindRun/_refundReminderTick` (periodKey igual al del reclamo:
  `daily:YYYY-MM-DD`, `weekly:<lunes>`, `monthly:YYYY-MM`). Push `url:'/?open=refund'` ⇒ `app.js` abre Reembolso.
- **Revisión semanal:** `_weeklyMetrics` (regalado/depositado desde `Transaction`, sin `DailyClose`) + `weeklyReview.decide` ⇒
  `journeyTuning`; informe en `Config['weeklyReview']`; rutas `/api/admin/weekly-review` (+`/run`).
- **Piloto:** `getAutopilotConfig` (fijo: 19:00, 4 h, 3 tandas/30 min, tope 8 o el del Centro), `_autopilotMonthItems(Raw)`,
  `_autopilotProgramMonth`, `_autopilotClearFuture`, `_autopilotTick`; ruta `/api/admin/cronograma-autopilot`. Las campañas
  las ejecuta `_schedTick` como cualquier otra (`payload` → `_createNotifBatchFromBody`).
- **Rollover de los bonos del piloto (#366/#367):** el lote con % automático exige `rolloverX`; ausente/vacío = x2 (default del
  formulario del panel). El rollover del piloto se elige en COMANDOS → "🤖 Rollover de los bonos del piloto automático"
  (`Config['autopilotRollover'] {x}`, de fábrica `AUTOPILOT_ROLLOVER_DEFAULT` = 2, opciones `BONUS_ROLLOVER_OPTIONS`, guarda solo
  el admin general y se valida contra `bonus.multipliers` de la plataforma; rutas `/api/admin/autopilot-rollover`). Se aplica al
  SALIR cada tanda en `_schedRunPart` (`c.autoKey` + % automático), así alcanza a las campañas ya programadas. El rollover
  GLOBAL activado lo pisa, como a todo. Test: `node scripts/test-autopilot-rollover.js`.
- Locks multi-instancia: `_cronClaim(name, ttl)` sobre `Config['cronlock_<name>']` (fail-open).


### 10.4 Sorteos (#360 — réplica de BUFFALOGIROX #271 → #271d, que a su vez replica PICA ROJA #915 → #981 / #1036 / #1037 / #1039 / #1138-i)

> El código conserva las marcas `#271` / `#271b` / `#271c` / `#271d` de BUFFALOGIROX (son las que cortan los tests y las que se buscan
> para replicar): en ESTE repo todo eso entró junto en el #360. Lo que cambió respecto del origen está al final ("Diferencias con BUFFALOGIROX").


- **Interruptor:** `featureFlags.sorteos` (COMANDOS → 🧩 Funciones), apagado de fábrica. Apagado ⇒ `GET /api/sorteos` responde
  `{enabled:false, off:true}` (la PWA esconde el botón ☰ `#menuSorteosBtn` y las tarjetas `[data-srt-cards]`), TODAS las demás rutas
  404 `FEATURE_OFF` (`_sorteoGate`), `_sorteoTick` devuelve `{off:true}` (ni puntos, ni tickets, ni sorteos automáticos), `_sorteoNudgeTick`
  no hace nada, el ítem del panel (`data-feature="sorteos"`) y el botón del chat `#btnSorteoExplain` quedan ocultos; `/api/config/access`
  informa `features.sorteos`. Con la función prendida hay un 2° interruptor dentro de la sección (`Config['sorteos'].enabled`, APAGADO de
  fábrica): la app no ve nada hasta que el admin general carga premios/fechas y tilda "Sorteos visibles en la app".
- **Todo el server en UN bloque** de server.js entre `// ===== #271 SORTEOS` y `// ===== fin #271 SORTEOS =====` (antes del SPA fallback);
  `scripts/test-sorteos-server.js` lo corta por esas marcas y lo corre en un vm: no mover código fuera del bloque.
- **Reglas puras:** `src/services/sorteos.js` (defaults, `normalize`, `periodOf`, `computePoints`, tickets, `drawNumber`, Bases `terms(cfg,
  key, now, brand)`, `explainVars`, `drawKey`/`extraKey`/`prizeRef`). Modelos `SorteoEntry` (anotados; único userId+key), `SorteoScore`
  (puntaje por período; único key+periodKey+userId), `SorteoTicket` (números correlativos; único key+periodKey+n), `SorteoCounter`
  (contador atómico), `SorteoImage` (fotos de premios en la base, ≤600 KB).
- **Motor `_sorteoTick` (cada hora, 1ª a los 3 min):** lock `_sorteoLock('tick')` (Config `srtlock_*`, atómico; si la base falla NO corre —
  distinto de `_cronClaim`). Toma los que cargaron en el período (`SORTEO_REAL_DEP`), pide apostado/bono a 1girox
  (`getPlayersStatsBatch`, ≤100 por request, tramos ≤85 días), guarda el acumulado por día (`cum`), calcula puntos y emite la DIFERENCIA de
  tickets (nunca bajan). Batch caído ⇒ tira y no toca puntajes. Diag en `Config['sorteodiag']` (`runs['<key>']` y `runs['<key>:prev']`).
  **#271b:** el lock tiene DUEÑO (`_sorteoLock` devuelve un token; `_sorteoLockRenew` lo renueva por sorteo; `_sorteoUnlock` sólo suelta el
  propio). Lo que ya tiene cada cliente sale de CONTAR sus `SorteoTicket` (no del puntaje guardado) y cada ticket lleva `seq` (su número de
  orden del cliente) con índice único parcial `{key, periodKey, userId, seq}`: aunque se corte antes de guardar puntajes o dos instancias
  emitan a la vez, no se duplican tickets. El mensual procesa también el **mes que cerró** (`prevPeriod`): lo puntúa hasta su fin, publica su
  huella y lo revela (antes el mensual nunca cerraba). Anotados = `joinedAt ≤ fin del período` (anotarse tarde no entra al mes cerrado).
  "Recalcular" = sólo admin general y respeta `Config['sorteos'].enabled`. Índice de `SorteoScore` igual al orden del ranking
  (`points, wagered, firstDepositAt`); `GET /api/sorteos` cachea 60 s la parte común por período (`_sorteoPubCache`, se limpia en cada tick).
- **Sorteos verificables:** registro en `Config['sorteodraws']` escrito POR CAMPO (`value.<llave>`) con escrituras condicionales
  (`_sorteoDrawSaveIf`): huella una sola vez (`seedHash $exists:false`), revelado una sola vez (`revealedAt: null`; sólo quien lo escribe
  avisa al ganador). **#271b — LISTA CONGELADA y tiempos fijos (sin "adelantar"):** al publicar la huella se guarda en un doc aparte
  (`Config['srtfrz:<llave>:<hash16>']`, `$setOnInsert`) la lista de tickets que pueden ganar — de anotados hasta el corte (fin del período; en
  el quincenal, la hora de la huella), sin bloqueados / radar (`fraudFlags`) / staff / **multicuenta por banco** (`BankMovement.fromKey`
  compartido con otro `matchedUserId`, sin contar nuestros titulares — `_ourHolderNames` / `_isOurHolder`, agregados en el #360; `_sorteoBadUsers`) — y en el acta `count`, `total`, `eligHash =
  listHash(lista)`, `frozenKey`. Ganador = `lista[drawIndex(seed, llave, count)]` (sha256 mod count: misma chance para cada ticket, sin
  "pasa al siguiente"). Tiempos en `sorteos.js`: `FREEZE_H=6` (huella del 1° premio 6 h después del cierre), `REVEAL_H=48` (semilla 48 h
  después de `publishAt` = `revealAt`), `MIN_GAP_H=12` (entre huella y semilla, en todos), `MID_REVEAL_HOUR=20` (quincenal: huella al empezar
  el día, semilla desde las 20 h ART). `commitBlock` / `revealBlock` lo validan para el motor Y para el panel (el `early` se ignora). El panel
  nunca recibe la semilla antes de revelar (`_sorteoNoSeed`). El 2° y 3° premio se congelan con la huella (`rankTop`, top 5 elegibles) y al
  revelar se guardan en `rank` (sin el ganador del 1°): la app y el panel leen eso, no recalculan. El panel opera sobre el mes anterior con
  `periodKey` (`period.prevKey`); el Gran Sorteo sólo sobre su período.
  **SORTEO EXTRA**: también huella → semilla (`POST …/draw-extra {periodKey, step:'commit'|'reveal'}`): la huella congela `[[userId,
  username]]` ordenada por id (`eligHash` = `listHash` de `idHash(userId)`, #271c), la semilla va ≥12 h después; una sola vez, sin repetir (ni
  con `redo`), y sin revelar no se paga. Mezcla: `extraShuffle(lista, semilla, llave)` = Fisher–Yates con sha256(semilla|llave|shuffle)
  encadenado (`EXTRA_METHOD`). **No** arranca de sha256(semilla): esa ES la huella pública y dejaría calcular los ganadores antes de revelar.
- **#271c — robustez del registro y del motor:**
  - `Config['sorteodraws']` se crea UNA vez (`_sorteoDrawsEnsure`, `$setOnInsert`) y después todo es `updateOne` SIN upsert: condición no
    cumplida = `matchedCount 0`. `_sorteoDrawCommit` devuelve SIEMPRE lo guardado (o tira). La lectura es estricta (`Config.findOne`): si la
    base falla, la pasada del motor se saltea (no re-puntúa un período ya publicado).
  - Lista congelada en PARTES de 20.000 (`<fk>:<i>`, `SORTEO_FROZEN_CHUNK`) + cabecera `<fk>` `{chunks, count}` escrita al final; nunca
    llega a los 16 MB. Es también la página de `GET /api/sorteos/:key/frozen`.
  - El acta guarda al publicar: `amount` (quincenal), `prize` (1° premio), `revealAt` (hora de revelado: `revealBlock` usa la del acta) y
    `excluded` (hasta 200 `{userId, username, why}`) + `excludedCount`. Revelar y pagar usan el monto del acta, no la config.
  - 2° y 3° (`_sorteoRankTop`): primero los anotados hasta el corte, después el ranking entre ellos (`userId $in`), de a 50, hasta 5 sin excluir.
  - ACTIVACIÓN: `Config['sorteoactivated'].<sorteo>` = primera pasada del motor con todo prendido y sin PRÓXIMAMENTE. Un período que terminó
    antes nunca se puntúa ni se sortea (motor y panel: `_sorteoPeriodFor`, que además rechaza meses antes de `startMonth`). Con
    `comingSoon` el motor no emite tickets ni publica nada; el panel tampoco publica huellas.
  - Lock del motor: al terminar queda "descansando" (`value.done`, `_sorteoLockRest`) hasta 50 min después del arranque: con N instancias
    hay UNA pasada por hora. "Recalcular" (`_sorteoTick({manual:true})`) puede tomarlo igual. Los locks de pago y revelado se BORRAN al
    terminar (`_sorteoLockDrop`).
  - Pago: si la Transaction del premio no se puede crear, 502 "reintentá" y NO se marca `paid` (la reference fija hace seguro el reintento);
    "ya pagado" sin Transaction la crea (`_sorteoPrizeTx`).
  - `publishHour` validado 0–23 (`pubHour`; 0 es medianoche) en `normalize` y en el PUT (400).
  - Índice `BankMovement {matchedUserId, matchStatus}` para la multicuenta por banco.
- **Premios en plata** (SORTEO EXTRA y quincenales): SOLO desde el panel, admin general, `POST /api/admin/sorteos/:key/pay`
  `{kind:'extra'|'mid', periodKey, date?, userId}` → `girox.creditGift(username, monto, { rolloverX: cfg.payout.rolloverX, reference:
  prizeRef(...), description:'REGALO — Premio del …', ignoreGlobalRollover:true })` (#271d: flujo propio "Premios de sorteos", el rollover
  GLOBAL NO lo pisa; 0 = retirable. Este repo no tiene `GIFT_ROLLOVER_FLOWS` por flujo: el control es el campo del panel de Sorteos). **#271d — pago en pasos:** creditGift → `credited.<userId>` (`{at, amount, creditedAs, rolloverApplied, mergedOld, txId}`,
  condicional) ANTES de la Transaction → Transaction con id FIJO `srt-<ref>` (E11000 = ya existe) → `paid.<userId>`. Un reintento con
  `credited` NO vuelve a llamar a creditGift (con rollover > 0 iría por otra rama — unificar / depósito / bono0 — con otro payload para la
  misma reference). Toda falla después de acreditar ⇒ 502 "reintentá" + `payErr`. El aviso `/sys_sorteo_paid` sale cuando ESTA llamada
  escribió `paid` (aunque 1girox diga duplicate) con `{rollover}` = `_rolloverNoteText(rolloverApplied)` (si el texto de COMANDOS no la
  tiene, se agrega al final). Las Bases dicen el rollover real (`prizeRolloverText`). Lock `pay-<ref>` de 6 min; marca
  `value.<llave>.paid.<userId>` CONDICIONAL (#271b: sólo si `winner.userId` / `winners.userId` sigue siendo ese cliente y no estaba pagado;
  si no, `alreadyPaid` o 409); falla ⇒ `payErr.<userId>` + 502 "reintentá" (misma reference ⇒ 1girox responde `duplicate`, nunca dos
  pagos). Transaction `type:'bonus'`, `metadata.source:'sorteo_prize'`, `metadata.sorteoRef` (no se duplica) + `_giftMeta`. Aviso al cliente
  `/sys_sorteo_paid`. Los premios en especie (1°, 2°, 3°) se entregan a mano (nota interna en el chat del ganador).
- **Rutas:** app `GET /api/sorteos` (con `extraDraw`: huella, cantidad y huella de la lista del EXTRA desde que se publica),
  `GET /api/sorteos/:key/frozen?kind=main|mid|extra&periodKey&date&page` (#271c, "ver lista": números de ticket; en el EXTRA `idHash` + nombre
  tapado, nunca userId ni usuario; caché 10 min por página; la PWA recalcula la huella con `crypto.subtle`), `POST /api/sorteos/:key/join` (400 con el período cerrado; requisitos: app, notificaciones, celular VERIFICADO (`phoneVerified`), una carga, cuenta con 7 días,
  y opcional "Comunidad" = la clave `telegram` de los requisitos, link `/go/comunidad`), `GET /api/sorteos/img/:id`.
  Panel (`adminMiddleware`; editar/sortear/acreditar/aviso = admin general): `GET|PUT /api/admin/sorteos`, `POST …/prize-image`, `…/recalc`,
  `GET …/:key/tickets`, `POST …/:key/draw/:step` (commit|reveal), `…/:key/draw-extra`, `…/:key/pay`, `…/explain`, `GET …/stats`,
  `POST …/nudge/run`, `POST …/:key/reactivate` (#271d). `…/draw-extra` acepta `step:'discard'` (#271d): borra
  una huella del EXTRA publicada con un `method` distinto de `EXTRA_METHOD`, sólo sin revelar ni acreditar; revelar una así da 409
  `OLD_METHOD`. "ver lista" (`/frozen`) pide además `Config['sorteos'].enabled` y el sorteo prendido; página fuera de rango ⇒ 404; se
  cachean sólo las páginas (por `frozenKey`, inmutables) y el acta se lee en vivo. `idHash(userId, llave|semilla)`: con sal secreta
  hasta revelar.
- **Aviso semanal** (`_sorteoNudgeTick`, cada 10 min): lunes ART, 12 h y 19 h (`/sys_sorteo_nudge`) a quien cargó en 30 días y no se
  anotó al mensual; 10 h historia SÓLO si `featureFlags.stories`. **#271b:** sale como LOTE sin regalo por `_createNotifBatchFromBody`
  (`giftType:'none'`, `dailyCap:1`, `monthlyCap` del Centro de avisos, `link:'/?open=sorteos'`): pasa por los topes, `notifPrefs` y fatiga.
  El lock se toma ANTES de leer `Config['sorteonudgelast']` (estado por día/franja).
- **#271d — activación y motor:** `Config['sorteoactivated']` = `{ <sorteo>: ISO, by: { <sorteo>: motivo }, lastOk: { <sorteo>: ISO } }`.
  "⏮ Reiniciar activación" (admin general) la pone en "ahora". El motor la reinicia solo si `lastOk` es anterior al inicio de un período
  que ya cerró (no corrió un período entero). Una pasada que no hizo nada (interruptor de adentro apagado, error general) suelta el lock;
  sólo una pasada completa lo deja descansando. Prender "Sorteos visibles" en el PUT dispara una pasada (`_sorteoKick`, sin esperar).
  `_sorteoDrawSaveIf` recrea `Config['sorteodraws']` y reintenta una vez si el doc no existe.
- **Config:** `PUT /api/admin/sorteos` y `…/prize-image` leen la config con `_sorteosCfgStrict()` (si la base falla ⇒ 503, nunca mezclan
  sobre los defaults). No se cambian inicio/fin del Gran Sorteo con tickets emitidos en el período actual (400).
- **Reglas que NO cambian (decisión del owner):** el SORTEO EXTRA exige N cargas en el período (`extra.minDeposits`, 10 por defecto); se
  documenta, no se toca.
  Tilde `nudge.enabled` y "Mandar ahora" en la sección.
- **Soporte:** botón "🏆 Explicación del sorteo" en el header del chat → `POST /api/admin/sorteos/explain` → `_sendUserSystemMessage` con
  `metadata.action:'sorteos'` (texto `/sys_sorteo_explain` con las vars de `explainVars`); `chat.js` pinta el botón que abre el sorteo
  (`GET /api/messages/:userId` ahora proyecta `metadata`). El botón `.srt-chat-btn` de la PWA sólo se ve con `html.srt-on` (lo pone
  `js/sorteos.js` cuando hay sorteos visibles). Comandos nuevos: `/sys_sorteo_explain`, `/sys_sorteo_winner`, `/sys_sorteo_paid`,
  `/sys_sorteo_nudge`.
- **PWA:** `public/js/sorteos.js` (`VIP.sorteos = {init, load, open, close, join, step, terms, termsClose}`; arma su propia ventana
  `#srtModal`), `public/css/sorteos.css`. Entradas: ☰ `#menuSorteosBtn`, tarjetas `#srtHomeCards` en `#homePanel`, push `/?open=sorteos`
  (también `vip-open` del SW), historia `app:sorteos`, botón del chat. `VIP.ui.showChatScreen` llama `VIP.sorteos.init()`.
- **Panel:** sección `#sorteosSection` (`loadSorteos` y compañía al final de admin.js): config, fotos, Participando / Anotados / Tickets /
  Sorteo (actas + 💸 del quincenal) / SORTEO EXTRA (💸 Acreditar por ganador) / 📈 ¿Sirve?.
- Tests: `scripts/test-sorteos-rules.js`, `test-sorteos-server.js`, `test-sorteos-front.js`.
- **Checklist para replicar en otra app** (copiar desde BUFFALOGIROX; cada punto se busca por `#271`):
  1. Archivos nuevos: `src/services/sorteos.js`, modelos `src/models/Sorteo{Entry,Score,Ticket,Counter,Image}.js`, `public/js/sorteos.js`,
     `public/css/sorteos.css`, tests `scripts/test-sorteos-{rules,server,front}.js`.
  2. `src/services/featureFlags.js`: flag `sorteos` (apagado de fábrica) + `/api/config/access` → `features.sorteos`.
  3. `server.js`: el bloque entero entre `// ===== #271 SORTEOS` y `// ===== fin #271 SORTEOS =====` (antes del SPA fallback y DESPUÉS de
     `authMiddleware`: TDZ). Trae sus crons (`_sorteoTick` cada hora, `_sorteoNudgeTick` cada 10 min). Fuera del bloque:
     (en apps con `STAFF_SECTION_API`: la entrada `sorteos`; acá no existe); los 4 comandos `/sys_sorteo_{explain,winner,paid,nudge}` en la lista de comandos del sistema;
     `GET /api/messages/:userId` proyectando `metadata`; `link` de NotifBatch en `_createNotifBatchFromBody` y en el motor de la cola de lotes (acá el `Message.create` + `sendPushIfOffline` del destinatario; en BUFFALOGIROX `_processNotifBatchRecipient`).
  4. Modelos existentes: `NotifBatch.link`; índice `BankMovement {matchedUserId, matchStatus}`.
  5. PWA: `index.html` (link del CSS, script, botón ☰ `#menuSorteosBtn`, tarjetas `[data-srt-cards]`), `ui.js` (`showChatScreen` →
     `VIP.sorteos.init()`), `chat.js` (botón de `metadata.action:'sorteos'`), `stories.js` (`app:sorteos`), SW (`/?open=sorteos`) + bump.
  6. Panel: `adminprivado2026/index.html` (ítem `data-feature="sorteos"`, `#sorteosSection`, botón `#btnSorteoExplain` en el header del
     chat), bloque de Sorteos al final de `admin.js` (+ `applySorteoExplainToChatHeader` al abrir un chat), `admin.css`, bump del SW.
  7. Adaptar por app (decidir con el owner): requisito "Comunidad" (`telegram` en requisitos; link de la comunidad del equipo), EQUIPOS
     (marca por equipo en las Bases, staff de equipo), la función de PLATA de la plataforma (acá `girox.creditGift` con reference fija;
     en apps con `plat.*` va por `plat.creditUserBalance` con `opts.reference` y su flujo de rollover), verificación del celular (campo
     `phoneVerified` u otro), multicuenta por banco (`BankMovement.fromKey` / `_ourHolderNames`; en otras apps puede ser `duplicateOf`),
     `getNotifCenterConfig` / topes del Centro de avisos, y si existe `GIFT_ROLLOVER_FLOWS` (sumar `sorteo` ahí en vez del campo propio).
  8. Correr los 3 tests, `node --check`, `check-tdz` y la búsqueda de `function` duplicadas.
- **Diferencias con BUFFALOGIROX (adaptaciones del #360, lo mínimo que esta app obliga):**
  - **Sin EQUIPOS:** no hay `teamService` ni marca por equipo. `_sorteoBrandFor()` devuelve la marca fija `SORTEO_BRAND = 'CARGAS 1GIROX'`
    (Bases); la Comunidad es una sola (`communityUrl: '/go/comunidad'`); `_isGeneralAdminReq(req)` = `role === 'admin'`; el botón
    "🏆 Explicación del sorteo" no filtra por staff de equipo.
  - **Sin `STAFF_SECTION_API`** (acá no hay permisos de staff por sección): las rutas del panel pasan por `adminMiddleware` (admin,
    depositor, withdrawer, comunidad) y lo sensible (config, sortear, acreditar, aviso, recalcular, reiniciar) por `_sorteoOwnerOnly`.
  - **Ayudas nuevas FUERA del bloque** (justo antes de `// ===== #271 SORTEOS`; allá ya existían por otras funciones):
    `_isGeneralAdminReq`, `_rolloverNoteText(x)` (nota del rollover REAL; con el texto de esta app: el rollover se cumple con cualquier
    juego, igual que `buildRolloverVars`), `_sendUserSystemMessage(user, content, {metadata, push})` (mensaje del sistema + sockets +
    push, con `metadata` para el botón del chat), `BANK_IDENTITY_STATES`, `_ourHolderNames()` (config hgcash + `Config['cbu']` + todas
    las cuentas hgcash / Finpro del panel; sin la lista a mano `Config['ourHolders']` ni la caché de Finpro, que acá no existen) y
    `_isOurHolder`.
  - **Texto del rollover:** `sorteosRules.prizeRolloverText` y `_rolloverNoteText` NO dicen "las apuestas en deportes no suman" (eso es
    de BUFFALOGIROX): usan el criterio de esta app ("cualquier juego: slots, casino en vivo o deportes").
  - **PWA — el cliente vive DENTRO del casino (#360b, auditoría de la réplica):** `#casinoOverlay` (z-index 99999) tapa la pantalla
    vieja, así que el botón ☰ `#menuSorteosBtn` y las tarjetas `#srtHomeCards` (después de `#giftClaimCard`) sólo los ve quien está en
    la pantalla vieja (staff / cambio de clave). Para el cliente:
    - `.srt-modal` va en z-index **2147483000** (la capa de `#referralModal` / `#welcomeCodeModal`, por encima del casino y del hub
      PREMIOS 2147482900); Bases y "ver lista" son capas internas (`.srt-terms`) y suben con ella.
    - Entradas visibles: tarjetas `[data-srt-cards]` en el asistente del casino (`#srtBotCards`, en el home de `casinoBotGo('home')`,
      dentro de un globo `[data-srt-wrap]` que nace oculto) y en el hub 🎁 PREMIOS (`#srtHubCards`, en `openRewardsHub`). Las pinta
      `VIP.sorteos.paint()` (= `paintEntry`): con la función o los sorteos apagados quedan ocultas.
    - Avisos (errores al anotarse, "ya estás anotado") DENTRO de la ventana (`#srtMsg`); con la ventana cerrada, cartel propio
      `.srt-float` (z-index 2147483100). Nunca `VIP.ui.showToast` (z-index 26000, tapado por el casino).
    - Pasos: "hacé una carga" = `goDeposit()` — cierra la ventana (y el hub), entra al casino si no está abierto (`enterCasino` es
      async), y reintenta cada 250 ms (hasta ~8 s) hasta que existe `#casinoBotArea`; recién ahí `openCasinoChat()` +
      `casinoBotGo('deposit')` (que no hace NADA si el asistente todavía no existe). "Celular" sube `#verifyPhoneModal` y "app" /
      "notificaciones" suben `#appTestHelpOverlay` a la misma capa.
    - Push `/?open=sorteos`: se captura al CARGAR `sorteos.js` (antes del login y de la entrada automática al casino); la URL se limpia
      recién en `init()`; la ventana abre cuando hay sesión y datos, encima del casino.
    Scripts con `?v=360b`.
  - **Multicuenta por banco (#360b):** el webhook de hgcash de este repo NO guardaba `BankMovement.fromKey` (sólo Finpro). Ahora lo
    guarda (`_bankFromKey(p.fromName)`, sólo entrantes), el campo tiene índice, y `_backfillBankFromKey` (2 min después del arranque,
    una vez: `Config['migration_bank_fromkey_done']`, lock `_cronClaim('bankfromkey')`) completa los entrantes viejos. Nada más en este
    repo lee `fromKey`: el anti-multicuenta de los bonos (#259) sigue cruzando por `fromCBU` / `fromName` exacto + comprobantes.
    `_ourHolderNames` usa `_fpList()` (incluye la cuenta Finpro que sólo está en SSM) y no cachea una lectura que falló.
  - **`/sys_sorteo_paid` (#360b):** se pasa `rollover_txt` con la nota del rollover PROPIO del premio (acá `renderSystemCommand`
    reemplaza `{rollover_txt}` por el rollover GLOBAL si no viene en las variables). El pago lee al cliente con `fcmToken fcmTokens
    notifPrefs` (sin eso `sendPushIfOffline` no mandaba la push del premio acreditado — heredado del origen).
  - **Panel:** el cliente del chat abierto lo guarda `applySorteoExplainToChatHeader` en `_srtChatUser` (acá no existe
    `window._chatUserInfo`).
  - **Resultados ambiguos:** `giroxService` de esta app no devuelve `ambiguous` ni hay `_alertMoneyAmbiguous`: una acreditación sin
    confirmar da 502 "reintentá" + `payErr`, y el reintento usa la MISMA reference (1girox responde `duplicate`).
  - **No toca** la ruleta de bienvenida, el bono de 1ª carga ni el bono general: los sorteos no se enganchan en ningún flujo de carga
    (sólo LEEN `Transaction` y los stats de 1girox).
- **Sin replicar de PICA ROJA (no existe acá):** publicaciones en el canal de Telegram, ranking del bot, historia con foto automática y
  audiencia, tilde en el Centro de avisos, puntos por misiones (`MissionClaim`), estadística en INICIO con PIN, píldora del casino / mini
  hoja / panel en línea, migraciones (#981).


## 11. Finpro: segundo banco con API (hasta 3 cuentas) + "Bancos automáticos" + rotación (#349, réplica #202–#216 de AUTOREEMBOLSOSjygactivo)

Finpro convive con hgcash: comparten `BankMovement`, candados (`HgcashCharge`), "Movimientos del banco" y **`hgcashAutoCarga`** (misma plata:
`girox.depositToUser` con `reference vip-hg-<coelsa>`). Cliente: `src/services/finproService.js`.

### 11.1 Las tres llaves generales (panel 🏛️ Bancos — Configuración → 🏦 Bancos automáticos)
| Llave | Config | Lee | Valores |
|---|---|---|---|
| Por dónde ENTRAN las cargas | `hgcash.enabled` + `Config['finpro'] = {enabled, mode}` | `getHgcashConfig()` / `getFinproConfig()` | hgcash / finpro / both / none |
| Por dónde SALEN los retiros | `Config['bankProvider']` | `getBankProvider()` | `'hgcash'` (default) \| `'finpro'` |
| Qué cuenta VE el cliente | `Config['bankShown']` | `getBankShown()` | `'hgcash'` (default) \| `'finpro'` \| `'manual'` |

`bankShown` decide QUIÉN puede reescribir `Config['cbu']`: `_hgApplyActiveToConfigs` solo si es `'hgcash'`, `_fpApplyShownToCbu` solo si es
`'finpro'`; con `'manual'` nadie. Al reescribirlo NO se hereda nada de la cuenta anterior (un alias viejo mandaría la plata a otra cuenta).
`_bankLabel(provider)` da el nombre para textos; `_bankCfgForMovement(m)` devuelve la config (enabled/mode/umbrales) del banco de ESE movimiento.
Sin tocar nada tras el deploy todo queda como antes: cargas y retiros por hgcash, el cliente ve la cuenta hgcash en uso.

### 11.2 Cuentas (`Config['finproAccounts']`)
`{ accounts: [{ key:'f1'…, label, apiKeyEnc, apiSecretEnc, webhookSecretEnc, …Last4, bankId, account, fromCvu, extraCvus, baseUrl, alias, bank,
titular, cuit, incomingEnabled }], activeKey, incomingMode:'all'|'active', switchedBy/At }`, cifrado con `_credEncrypt` (clave derivada de
JWT_SECRET). Cada instancia lo descifra a los 9 s y cada 15 s (`_loadFinproCredentials`). Sin cuentas en el panel valen las env/SSM
(`FINPRO_API_KEY/SECRET/ACCOUNT/FROM_CVU/WEBHOOK_SECRET/API_URL`) como pseudo-cuenta `key:null` (`_fpEnvAccount`, se guarda como `'env'`).
- **EN USO** = paga retiros (si `bankProvider='finpro'`) y es lo que ve el cliente (si `bankShown='finpro'`). Las demás = respaldo.
- **Quién recibe:** `_fpAccountReceives(a)`; `_fpMovementAutoOff(m)` da el motivo si no carga sola (lo usa `_hgMovementAutoOff`, que cubre los DOS bancos).
- **Contexto por cuenta:** toda operación de `finproService` acepta `ctx`. `_fpCtx(a)` lo arma; **`_fpCtxFor(key)`** lo resuelve para un pago
  existente y devuelve `{ok:false}` si esa cuenta ya no está (nunca cae en otra cuenta).
- Una cuenta (hgcash o Finpro) no se guarda sin CBU/CVU de 22 dígitos y alias.

### 11.3 Cargas entrantes
1. **Webhook** `POST /api/finpro/webhook` (público, firmado HMAC-SHA256 de `timestamp.body`, `X-Webhook-Signature` / `X-Webhook-Timestamp`;
   fail-closed en producción sin secreto). La cuenta sale del CVU destino (`_fpAccountForCvu`). → `_finproIngestIncoming` crea el `BankMovement`
   (`movementId 'fp:<id>'`, `provider:'finpro'`, `accountKey`; dedupe por id y por coelsa) → `hgcashMatchFromMovement`. Entrante a un CVU no
   cargado, o saliente → `_finproIngestLedger` (`matchStatus 'ignored'`, `outKind`/`payoutId`).
2. **Verificación del comprobante** (respaldo): `hgcashMatchFromComprobante` → `_finproVerifyComprobante` → `_finproVerifyAcross`
   (`transfers/verify/incoming` por coelsa, o monto+fecha). Confirmada → ingesta + `hgcashAutoCarga`. No encontrada →
   `Comprobante.finproVerifyStatus='pending'` y `_finproReverifyTick` reintenta cada 2 min hasta 90 min.
   **Propio de este repo:** si Finpro todavía no la ve, el chat pasa igual a ABIERTOS al toque (`_scheduleNoMatchAlert`, la regla de siempre);
   si la respuesta es AMBIGUA el comprobante queda `needs_review` y `_finproAmbiguousToOpen` abre el chat (el barrido de colgados ya no lo toma).
3. La nota interna de la carga avisa si la plata entró por una cuenta que NO es la que el cliente ve hoy ("⚠️ OJO: transfirió a la cuenta…").

### 11.4 Retiros
`POST /api/admin/payouts/:id/pay` → sale por `getBankProvider()` o por `body.provider` (pagar ESTE retiro con el otro banco; botones del chat:
Pagar / Pagar nuevamente · Pagar con otro banco · Ya lo pagué por fuera). Finpro = `_payPayoutViaFinpro`: reclamo atómico → `paying`,
`_deductChipsAtConfirm` (mismo guard `debitConfirmed !== true`), guarda `fpProcessId`/`fpTransactionId`/`fpAccountKey` y manda UN lote
(`withCvuLock`). Sin respuesta → queda `paying` con `fpAccepted:null` y `_finproSyncPayout` (poll hasta 24 h, botón sincronizar, callback
`POST /api/finpro/callback`) pregunta con la cuenta que pagó y aplica vía `handlePayoutStatusWebhook(p, 'finpro')`.

### 11.4b De qué cuenta sale cada retiro (#358, réplica #223 de AUTOREEMBOLSOSjygactivo)
`_payoutPickSource(body, monto)` → `{ provider, key }` (key `null` = la cuenta en uso de ese banco). Prioridad: `body.source`
(cuenta elegida para ESE retiro, botón "🏦 Elegir cuenta") > `body.provider` (panel viejo cacheado) > `Config['payoutSource'].mode`:
`active` (default, lo de siempre) · `fixed` (`hgcash:a2` / `finpro:f1`) · `richest` (mayor saldo entre `_paySlots()`, las cuentas de los
dos bancos que pueden pagar; saldos por `_paySlotInfo`, caché 20 s; si ninguna alcanza se frena ANTES de descontar fichas; si no se lee
ningún saldo, usa la cuenta en uso). La ruta `/pay` lo deja en `req._paySrc` y los dos caminos pagan con esa cuenta (perfil + token /
credenciales); el candado #351, `hgAccountKey` / `fpAccountKey` y el recibo reciben esa misma cuenta. Si la cuenta elegida dejó de existir
entre que se eligió y se paga → 400, no se cae sola en la que esté en uso.
En hgcash, la cuenta REAL que debita un perfil la decide `_hgPickApiAccount` (fijada a mano `payAccountId` > única > CBU > titular > id
guardado > adivinar `how:'guess'`): un token puede ver varias cuentas (`GET /accounts`). Una cuenta adivinada no se guarda en el perfil;
al cargar un token que ve varias tampoco se toma "la primera". `_hgLastApiPick` recuerda lo último resuelto (la nota interna agrega
`— debitó de "X"` vía `_hgDebitNote` si no coincide con el perfil).
**Correcciones de la auditoría (#358c, réplica #223c):** titular = IGUAL en forma compacta (`_hgNameKey`; titular, accountName y etiqueta)
y recién después CONTENIDO por palabras enteras (`_hgNameContains`; nunca la etiqueta). `_normName` es OTRA cosa (identidad bancaria /
anti-multicuenta): no mezclarlas. `_hgValidateCreds` conserva CBU/CVU de cada cuenta y `_hgIdForNewToken(perfil, v)` decide el id al
cargar un token (única / CBU / titular / null), también en la ruta legacy `/api/admin/hgcash/credentials`.
**Candado por cuenta REAL:** el envío guarda `PendingPayout.lastSendAccountId` (id de la cuenta del banco; `_payoutNoteSend(id, bank,
account, by, realAccountId)`) y `_payoutResendGuard(payout, bank, account, destCbu, confirmed, realAccountId)` trata como "otra ruta"
al mismo perfil con otra cuenta real (espera + confirmación). El reintento por 403 actualiza `lastSendAccountId`. Finpro no pasa cuenta
real (null). `resolveHgcashAccountId({ acct })` (un pago) NO usa el respaldo "último movimiento": devuelve null y el pago no sale.
`_payoutPickSource(body, monto, prev)`: en `richest`, un retiro con `lastSendBank` y `lastSendResult !== 'rejected'` vuelve por la misma
cuenta (`why:'retry-same'`) si ese slot sigue existiendo; `_paySlotNoWebhook(s)` saca de `richest` a un perfil hgcash sin secreto propio
solo si otro perfil tiene secreto (el payload lo marca `noWebhook`). La respuesta de `/pay` trae `paidFrom`.
**No hay** alarma de pago doble entre dos cuentas del mismo banco; un retiro fallado antes del #358c no tiene `lastSendAccountId`.
Endpoints: `GET /api/admin/payout-sources` (quien paga retiros) · `POST /api/admin/payout-sources` y
`POST /api/admin/hgcash/accounts/:key/pay-account` (solo admin general). `GET /api/admin/payouts` suma `payFrom`, `paySources`, `payFromReady`.
Panel: bloque "💸 ¿De qué CUENTA salen los retiros?" en 🏦 Bancos automáticos (`loadPayoutSources` / `savePayoutSource` / `pinHgPayAccount`)
y `choosePayoutAccount` en el cartel del retiro.
**Trampas:** la rotación (§11.5) y "USAR ESTA" no cambian de dónde salen los retiros si el modo es `fixed` / `richest`; un flujo nuevo
que pague dentro de `/pay` no lee `_hgActiveKey` / `_fpActiveAccount()` directo (usa `req._paySrc`). En este repo `/pay` es el ÚNICO lugar
que manda un retiro al banco (no hay pago masivo ni bajadas). Test: `node scripts/test-payout-source.js`.

### 11.5 Rotación automática y barra única
`Config['bankRotation']` + `_bankRotationTick` (cada 2 min, por instancia; todo APAGADO por defecto). Rota la cuenta EN USO del banco que ve
el cliente por CAÍDA (`_rotProbe`, N controles seguidos) o por TOPE diario/mensual de plata entrante (`_rotUsage`, cuenta también los
movimientos sin `accountKey`). Candidatas: `_rotSlots()` filtradas por `_rotSlotBlocked`, tope y probe; destino elegible por cuenta
(`limits[id].next`); otro banco solo con `crossBank` (y los retiros con `movePayouts`). **Vueltas** (`loop`, `Config['bankRotationLap']`): si
todas llegaron al tope del DÍA arranca otra vuelta (tope ×N); el tope del MES no da vueltas. Candado `Config['bankRotationLock']` (5 min).
Cambia con `_hgActivateAccount` / `_fpActivateAccount`. **Este repo no tiene Telegram:** el aviso queda en el log y en "Últimos cambios" de la card.
**Barra única** (`GET/POST /api/admin/bank-in-use`): todas las cuentas de los dos bancos y cuál ve el cliente; acá vive arriba de
Bancos — Configuración (no hay sección 🏦 Banco).

### 11.6 Endpoints (después de `authMiddleware`; credenciales = solo admin general)
`GET/POST /api/admin/banks` · `GET/POST /api/admin/bank-provider` · `GET/POST /api/admin/finpro/config` · `GET/POST /api/admin/finpro/accounts` ·
`DELETE …/accounts/:key` · `POST …/:key/activate` · `POST …/:key/incoming` · `POST …/accounts/incoming-mode` · `GET /api/admin/finpro/balance` ·
`GET /api/admin/finpro/diag` · `POST /api/admin/finpro/verify` · `GET/POST /api/admin/bank-rotation` · `GET/POST /api/admin/bank-in-use` ·
`GET /api/admin/hgcash/movements?provider=hgcash|finpro`. `GET /api/admin/payouts` trae `bankProvider` y `bankAccount`.

### 11.7 Trampas
- Finpro **no informa reversiones**: una transferencia confirmada se da por firme. La URL base por defecto dice "dev" pero es la de producción.
- Un pago existente se consulta con `_fpCtxFor(p.fpAccountKey)` / `_hgTokenFor(p.hgAccountKey)`, nunca con la cuenta en uso.
- No reusar un `process_id` salvo que el lote anterior haya sido ACEPTADO por la misma cuenta; **nunca reenviar un lote sin respuesta**.
- Rechazo seguro de un envío = sin error de red, http < 500 y (4xx salvo 408/429, o código de la tabla de errores). Lo demás queda `paying`.
- Cambio de banco con intento previo dudoso → 409 `needsConfirm` (`confirmOtherBank` en el body). `handlePayoutStatusWebhook`: ERROR solo actúa
  sobre `paying`; DONE del banco que NO pagó → nota "POSIBLE PAGO DOBLE".
- No se cambian credenciales/URL/bankId/CVU ni se borra una cuenta con pagos `paying` suyos.
- La verificación carga el monto que CONFIRMA Finpro, nunca el de la imagen.
- `BankMovement.provider` puede faltar en documentos viejos (= hgcash): filtrar con `{ $in: ['hgcash', null] }`.
- El HTML del panel NO debe repetir ids: el bloque de hgcash había quedado duplicado en COMANDOS (el #348 lo copió sin sacarlo) y el #349 lo sacó.
- **No portado de la fuente** (no existe en este repo): bandeja del banco / cierre diario / bajadas (`BankSweep`), Telegram, `plat.*`, el
  chequeo "comprobante a CBU ajeno" (`_comprobanteForeignCbu`).
- Tests: `node scripts/test-finpro-accounts.js`, `node scripts/test-finpro-webhook.js`, `node scripts/test-bank-rotation.js` (recortan bloques
  reales de server.js por marcadores: `const FINPRO_DEFAULTS`, `async function _banksPayload`, `const _finproLastProcessByCvu`,
  `async function handlePayoutStatusWebhook(p, provider)`).

### Cuenta en uso: cambio manual y registro (#350)
Cualquier rol del panel menos `comunidad` cambia la cuenta que ve el cliente con el botón fijo "🏦" (`bankQuickChip`, `admin.js`) →
`POST /api/admin/bank-in-use` (`_bankCanSwitch`). Todo cambio MANUAL (ese botón, la barra, o "USAR ESTA" en las cards de hgcash/Finpro)
queda en `Config['bankSwitchLog']` vía `_bankSwitchLog` (quién, rol, hora, de cuál a cuál); se lee con `GET /api/admin/bank-in-use/log`.
Un camino nuevo que cambie la cuenta en uso a mano tiene que llamar a `_bankSwitchLog`.

### Candado anti pago doble entre cuentas / bancos (#351, réplica #219 de AUTOREEMBOLSOSjygactivo)
La idempotencia de cada banco solo vale DENTRO de una cuenta (hgcash: `externalID`; Finpro: `process_id`). Todo camino que mande un retiro
llama, antes de reclamar el `PendingPayout`, a **`_payoutResendGuard(payout, banco, cuenta, cbuDestino, confirmado)`** (devuelve `null` o
`{ http, body }` para responder tal cual): (1) salida del banco ya registrada con el id del retiro → `alreadySent`, nunca se paga otra vez;
(1b, #352) desde que se pidió el retiro salió por fuera de la app el mismo monto al mismo CBU/CVU (`outKind:'unknown'`) → `needsConfirm`
antes del primer envío; (2) desde el primer envío salió el mismo monto al mismo CBU/CVU sin ligar a otro retiro → `needsConfirm`;
(3) reintento por otra cuenta u otro banco → `wait` durante `PAYOUT_RESEND_COOLDOWN_MS` (2 min) y después `needsConfirm` si el envío
anterior no quedó `rejected`. Justo antes del POST al banco: **`_payoutNoteSend(id, banco, cuenta, quién)`**; con la respuesta:
**`_payoutNoteResult(id, 'accepted' | 'rejected' | 'unknown', detalle)`** (`PendingPayout.lastSend*` + `sendLog`, últimos 20). En hgcash la
cuenta que paga se fija al empezar el pedido (`_hgAcctPay` / `_hgTokPay`) y el token viaja explícito (`createCashOut({ token })`,
`lookupAlias(alias, token)`, `resolveHgcashAccountId({ acct })`): nunca el global. Si un token ve varias cuentas se usa la del CBU (o id) de
ESE perfil. El panel muestra `wait` / `alreadySent` con un cartel fijo y `needsConfirm` con la confirmación de siempre (`confirmOtherBank`);
el cartel de confirmación del pago dice **SALE POR: <banco · cuenta>** (`window._payoutBankInfo`).
Test: `node scripts/test-payout-guard.js` (recorta el bloque entre `const PAYOUT_RESEND_COOLDOWN_MS` y `async function _payPayoutViaFinpro`).

### Pagos por fuera de la app y comprobante Finpro (#352, réplica #220)
- **Clasificación de salientes de hgcash (propio de este repo, sumado en el #352):** el webhook de movimientos marca cada `Outbound` con
  `outKind` según su `externalID`: `payout` (+ `payoutId`) si lo trae, `unknown` si no, `sweep` si empieza con `sweep-` (este repo no tiene
  bajadas: solo se etiqueta). En la fuente esto venía de su bandeja del banco; acá se sumó lo mínimo porque el candado y la alerta lo
  necesitan. Los salientes de hgcash ANTERIORES al deploy quedan con `outKind:null` (no alertan ni cuentan para el paso 1b).
- **Saliente externo:** un `BankMovement` `Outbound` con `outKind:'unknown'` es una transferencia que la app no originó (alguien la cargó
  en el panel del banco). `_alertUnknownOutbound(movementId)` se dispara al registrarlo (webhook hgcash y `_finproIngestLedger`): espera
  20/60/120 s por si se vincula a un pago nuestro (`hgTxId`/`hgTransactionId`, `fpCoelsaId`), reclama `raw._extAlertAt` (una alerta por
  movimiento) y, si hay un `PendingPayout` de 48 h con mismo monto (±1) y CBU, deja nota adminOnly en el chat (POSIBLE PAGO DOBLE si está
  `paying`/`paid`; PAGADO POR FUERA si `pending_review`/`failed`). **Este repo no tiene Telegram:** sin retiro coincidente queda solo el log
  `[bank-out-externo]`. ⚠️ Trampa: todo saliente NUEVO que origine la app tiene que quedar vinculado (externalID / payoutId) o dispara esta alerta.
- **Comprobante Finpro:** `maybeSendFinproReceipt(payout, coelsaId)` en la rama DONE de `handlePayoutStatusWebhook` (hgcash sigue con
  `maybeSendPayoutReceipt`, PDF + foto). Texto por `renderSystemCommand('/sys_payout_receipt_finpro')` (vacío = no se envía), idempotente
  por `receiptSentAt`.

### Retiro "VERIFICANDO" y cartel del chat (#353, réplica #221)
- **Estados que ve el operador** (cartel `loadPayoutBanner`, `GET /api/admin/payouts?status=chat`): `pending_review` → RETIRO PENDIENTE;
  `failed` con `verifyLeftSec>0` → 🛑 VERIFICANDO (sin botones); `paying` → ⏳ EN PROCESO (solo "Consultar estado"); `failed` → PAGO FALLADO
  (botones). `status=chat` solo trae `paying`/`failed` con `lastSendAt` de las últimas 24 h. El listado agrega `verifyLeftSec` y `sendLabel`.
- **Ventana de verificación (solo hgcash):** `PendingPayout.verifyUntil` + `hgSendUnknown`; `PAYOUT_VERIFY_MS` (3 min),
  `_payoutVerifyLeft/_payoutVerifyBlock` (junto al candado #351). La abre la rama de fallo de `/pay` cuando hgcash no responde claro
  (red / 5xx / 408 / 429); la cierran `handlePayoutStatusWebhook` (`_wasUnknown`: el banco lo tiene → `paying`/pagado; ERROR → liberado) y
  el webhook de movimientos (salida `outKind:'payout'` done → DONE). Bloquea `/pay` (los dos bancos), `/pay-other-bank`, `/cancel` y `/dismiss`.
  ⚠️ Trampa: toda ruta nueva que cambie el estado de un `PendingPayout` desde `failed` tiene que llamar a `_payoutVerifyBlock` antes.
- **Evento de socket `payout_update`** `{ userId, id, status }` a la sala de admins: refresca el cartel.

### Código COELSA del comprobante (#351)
La IA devuelve `codigo_coelsa` además de `numero_operacion` (`comprobanteAiService`, `normCoelsa`: 22 alfanuméricos con letras y números) →
`Comprobante.coelsaCode`. Lo usan `_comprobanteMatchesMovement` (regla 1b: == `BankMovement.coelsaCode`) y `_finproVerifyInputFor` (consulta
por código; si no confirma, se prueba por monto + fecha y solo se adopta si confirma una única transferencia). Una verificación por MONTO que
no alcanza para decidir NO pone el comprobante en `needs_review`: sigue matcheable para el aviso del banco que llega después (acá el chat pasa
igual a ABIERTOS por `_finproAmbiguousToOpen`). **Propio de este repo:** el servicio de IA es más simple que el de la fuente (prompt único,
sin salida estructurada): el campo se pidió dentro de ese mismo prompt.

### Rotación: cuenta fuera de la rotación (#351)
`bankRotation.limits[id].skip === true` → nunca es destino de `_bankRotate` y, si está en uso, `_bankRotationTick` no hace nada con ella.

---

## 12. CBU por DNI (#361, réplica #242 de AUTOREEMBOLSOSjygactivo) — APAGADO de fábrica

A los clientes cuyo DNI cae en un rango se les muestra un **CBU especial** (cuenta sin carga automática); al resto, el de siempre.
Las marcas del código dicen `#242` (las del origen; el test recorta por ellas).

- **Dónde (#362, réplica #245; pedido del owner: "todo lo de BANCO / CBU se activa desde Bancos — Configuración"):** la llave y la tarjeta 🪪 viven en
  🏛️ Bancos — Configuración (bloque "🔌 Funciones de banco", `loadBankFeatures` / `saveBankFeatures`, debajo de "💳 Datos de pago"; lo llama
  `loadBanksConfigSection`), NO en COMANDOS. Misma llave `Config['features']` y misma ruta `/api/admin/features` (manda SOLO las llaves de
  `featureFlags.BANK_KEYS` = dniCbu que el admin cambió respecto de lo dibujado, y redibuja con la respuesta del POST; el server mezcla).
  El GET devuelve `bankKeys`; COMANDOS → 🧩 Funciones las filtra. Una llave NUEVA de banco se suma a `BANK_KEYS`.
- **Llaves:** `featureFlags.dniCbu` + `Config['dniCbu']` (`enabled, desde, hasta, cbu, alias, titular, banco, ownDocs`). `dniCbu.normalizeConfig`
  solo da `active:true` con todo completo y válido. `_dniCbuActive()` devuelve la config activa o `null`.
- **Archivos:** `src/services/dniCbu.js` (reglas puras, copia exacta del origen), bloque `// ===== #242 CBU POR DNI` de `server.js`,
  bloque `#242` de `admin.js`.
- **Varias cuentas especiales con tope y rotación (#363, réplica #244):** `Config['dniCbu'].accounts[]` (hasta 3, clave fija por fila `s1`–`s3`,
  `limitDay` / `limitMonth` en pesos o null, `paused`) + `onAllFull` (`normal` = todas llenas ⇒ el CBU de todos, `why:'full'`; `restart` =
  otra vuelta: tope DIARIO × vuelta, el MENSUAL es duro). Forma vieja de una cuenta ⇒ `s1` (y el valor nuevo repite arriba la 1ª cuenta SIN
  pausar). `dniCbu.pickAccount(cfg, usage)` elige SIN estado la primera sin pausar que no llegó al tope; `_cbuForUser` la muestra
  (`acctKey`) y la anota en `User.cbuShownKey` / `cbuShownCbu` / `cbuShownAt` (select:false, sin esperar, condicional). Lo cargado:
  `_dniCbuDepositAcct(user, origin, movementId)` en `POST /api/admin/deposit` (antes del `Transaction.create`, nunca frena) marca
  `metadata.dniCbuAcct` + `dniCbuCbu` según el comprobante especial reciente (24 h, `Comprobante.dniCbuAcct` / `dniCbuCbu`) o la cuenta
  mostrada, SIEMPRE por CBU (las filas se pueden reordenar). **Este repo:** la carga manual no tiene selector de origen ni elige un
  movimiento de la bandeja ⇒ se llama con `(user, null, null)` (cuenta siempre que al cliente le toque el especial o haya comprobante al
  especial); `hgcashConsumeOnManualDeposit` no deja `metadata.movementId`, así que una carga que en realidad entró por hgcash / Finpro
  también suma (lado seguro: rota antes). Sin marca ni bonus fallido, la `metadata` de la carga sigue `null`. Después del create,
  `_dniCbuUsageTouch()`. `_dniCbuUsage` agrega hoy / mes argentino (`dniCbu.artBounds`) las marcadas sin `metadata.movementId` (índice
  parcial `dniCbuAcct_ts` en Transaction); `usageForCfg` las asigna a cada cuenta por su CBU (cambiar el CBU de una fila arranca de cero).
  Memoria 20 s (con generación), 5 s sin reintentar tras un fallo; sin lectura ⇒ la primera cuenta sin pausar. Tarjeta: 3 filas con
  "Hoy / Mes / 🟢 EN USO (vuelta N)" + selector "Cuando TODAS llegan al tope" + avisos; cartel del chat: qué cuenta se le mostró.
  Despliegue por tandas: no tocar la tarjeta 🪪 mientras convivan instancias viejas.
- **Decisión:** `_cbuForUser(userId)` → `{ cbu, special, why }`. Sin función activa devuelve `getConfig('cbu')` sin leer al usuario. Con
  función: `dniCbu.decide(user, cfg)` — `cbuMode:'special'` ⇒ especial; `'normal'` ⇒ el de todos; si no, DNI con fuente conocida dentro de
  `[desde, hasta]` (comparación numérica) ⇒ especial. Solo `role:'user'`. Cualquier error ⇒ el de todos.
- **Salidas que pasan por la función (las 4 de este repo):** `GET /api/config/cbu`, `POST /api/cbu/request`, `POST /api/messages/welcome`,
  `POST /api/admin/send-cbu`. Los lectores de `Config['cbu']` que quedan son del panel / bancos / arranque / sorteos (no le hablan al cliente).
- **Modelo `User` (todos `select:false`, sin default):** `dni, dniSource ('manual'|'bank'|'comprobante'), dniAt, dniRef (mov:<id> / comp:<id> /
  admin:<user>)`, `dniPrev*` (el anterior al reemplazo), `dniOther*` + `dniOtherCount` (documento distinto que NO pisó), `dniSharedSeen`,
  `cbuMode, cbuModeBy, cbuModeAt`. Quien los necesite los pide con `+campo`. Índices parciales `dni_exists_1` / `cbuMode_exists_1` (`$exists:true`).
  `BankMovement.fromCUITSource` (sin default) y `Comprobante.bankMatchStatus:'special_cbu'` son los otros dos cambios de modelo.
- **Lo NUESTRO (`_dniCbuOwn`)**: documentos (`ownDocs` + CUIT de cuentas Finpro + `_dniCbuOwnAuto`: `toCUIT` de entrantes y `fromCUIT` de
  salientes de los últimos 120 días, memoria 15 min, `maxTimeMS`), nombres de titulares (config, hgcash, Finpro, los que informa el
  banco) y CBU/alias (el de todos, cuentas con API, la especial).
- **Aprender el DNI** (todo termina en `_dniCbuApply`: plan de `dniCbu.planApply` + escritura condicional + chequeo cruzado):
  - **Banco** — `_dniCbuLearnFromMovement(movementId, userId)`, un solo enganche: `hgcashAutoCarga`, justo después de dejar el
    movimiento `auto_charged`. **Propio de este repo:** no existe `BankMovement.chargeSource`; `_dniCbuAutoLink(m)` le pone
    `chargeSource:'auto'` SOLO a un movimiento `auto_charged` con `matchedComprobanteId` (lo único que `dniCbu.docFromMovement`
    acepta). `manual_charged` (carga a mano que consumió el movimiento) o `auto_charged` sin comprobante ⇒ no enseña. hgcash:
    `fromCUIT`. Finpro: clave de `FP_ORIGIN_KEYS` en `raw` (anidada; se saltean objetos de destino; dos valores distintos ⇒ nada), o
    `fromCUIT` con `fromCUITSource === 'coelsa:<ese documento>'`, o consulta a Coelsa (`needLookup`).
  - **Comprobante** — `_dniCbuLearnFromComprobante`, reglas en `dniCbu.docFromComprobante(r, own)`: destino nuestro leído
    (`accountIn`: sufijo de ≥ 6 dígitos o alias), origen no nuestro, nombre del ordenante presente y `nameLike` falso contra los
    nuestros y contra el destinatario, documento válido, distinto del destinatario y no nuestro; y solo con `own.autoOk` (la lista
    de documentos propios del banco se pudo leer).
- **Comprobantes — orden en `analyzeComprobanteFromMessage`:** `_dniCbuComprobanteDest` (solo configuración) → `Comprobante.create`
  (con `special_cbu` si va a la especial) → `_dniCbuAfterComprobante(...)` SIN await (notas + DNI) → si es especial,
  `_reopenChatForManualCharge` (propio de este repo: el chat va a ABIERTOS) y corta; si no, matcheo del banco como siempre.
- **IA de comprobantes (propio de este repo):** el pedido es UN texto. `PROMPT` no cambia; con `opts.payerDoc` se manda `PROMPT_DOCS`
  (mismo texto + `documento_origen` / `documento_destino` en la lista de datos y en la de claves; `_buildPromptDocs` lo arma por dos
  anclas y devuelve `null` si falta una ⇒ se pide lo de siempre, con un aviso por log, sin tirar al arrancar). Los documentos vuelven
  en `payerDocs`. Con documentos pedidos: si `parseJsonLoose` no pudo, `_firstJsonObject` lee el primer objeto balanceado que trae la clave principal (EXIGE
  `es_comprobante`); y `rawText` sale de `_safeRawText` (solo las claves de siempre con valores sueltos; lista / envuelto / anidado ⇒
  `null`; nunca el texto crudo). El camino sin documentos no cambia.
- **Finpro — marca:** `_finproIngestIncoming` guarda `fromCUITSource` si el aviso trae `fromCuitSource:'coelsa'` (solo lo pone el webhook
  tras `lookupPayerCached`, con la llave prendida). Un aviso posterior que cambia `fromCUIT` pone su marca o la quita en la misma escritura.
- **Rutas (`/api/admin/dni-cbu/*`, 404 `FEATURE_OFF` con la llave apagada):** `GET|POST config` (admin), `GET user/:userId` (admin, depositor,
  withdrawer), `POST user/:userId/mode` (admin, depositor), `POST user/:userId/dni` (admin), `POST backfill` (admin).
- **Notas internas del chat:** las reciben todos los roles del panel (incluida `comunidad`) ⇒ no llevan el DNI, ni enmascarado.

**Trampas:**
- Todo lugar NUEVO que muestre o valide el CBU frente al cliente pasa por `_cbuForUser`; no leer `Config['cbu']` directo.
- No guardar nunca un CUIT/CUIL en `User.dni`, ni sacar el DNI de texto libre: siempre `dniFromIdDoc` sobre un campo de ORIGEN.
- No aflojar `_dniCbuAutoLink` / `LINK_STATES` (vínculos a mano) ni "destino nuestro leído" del comprobante sin que el owner lo pida:
  son las defensas contra anotar el documento de un tercero o el NUESTRO. Un camino nuevo que deje `auto_charged` sin ser la carga
  automática con el comprobante del cliente tiene que quedar excluido ahí.
- Un documento de Finpro sin marca o sin clave inequívoca no se usa.
- No poner `await` a `_dniCbuAfterComprobante` / `_dniCbuLearnFromMovement` en los flujos de carga.
- No sumar el CBU especial a `Config['cbu']`, la rotación ni las cuentas de un banco: dejaría de ser "sin carga automática".
- `special_cbu` es un valor nuevo de `Comprobante.bankMatchStatus`: el matcheo y el barrido de comprobantes sin carga (`none` /
  `pending`) no lo toman; el banner "comprobante pendiente" del panel SÍ lo muestra (se acepta y se carga a mano).
- El DNI no va en claro a logs, notas, webhooks, exports ni respuestas a la app. Nunca escribir `dni: null` (usar `$unset`).
- **Sin la lista automática no se aprende (#242c / #242d, acá #361c):** `own.autoOk === false` (esta instancia todavía no pudo leer
  del banco los documentos NUESTROS) ⇒ ni el comprobante ni el banco aprenden (`skip:'own_unknown'`) y la recorrida corta con 503
  `OWN_UNKNOWN` ANTES de buscar la tanda (no avanza el cursor). Lo del banco se recupera con la recorrida; lo de un comprobante de
  ese rato no se recupera solo. `_dniCbuOwnAuto` comparte UNA lectura en curso (`_dniCbuOwnAutoRead`, nunca tira; reintenta al
  minuto; `failSince` = primer fallo de la racha ⇒ aviso en la tarjeta pasada 1 h, sin tocar `autoOk`). **Toda fuente NUEVA de DNI
  automático mira `own.autoOk`.** Hay DOS `if (!own.autoOk) {` (comprobante y movimiento) más el de la recorrida: para editarlos,
  anclar por el texto del log o por `OWN_UNKNOWN`.
- Límite: `autoOk`, `failSince` y sus avisos son por INSTANCIA (la tarjeta puede no mostrar el problema de otra). Este repo no tiene
  el índice `{direction, matchStatus, createdAt}` de `BankMovement`: la agregación de documentos propios (`maxTimeMS` 8 s) y la
  recorrida (`maxTimeMS` 20 s) pueden agotar el tiempo con muchos movimientos ⇒ no se aprende solo y la tarjeta lo avisa.
- Límite: el DNI "por el banco" es el de quien pagó (ver WORKLOG #361, límites conocidos).
- Límite: un comprobante `special_cbu` sin resolver puede salir de ABIERTOS si el chat se cierra (carga automática posterior o cierre
  a mano) y el barrido no lo reabre (igual que `needs_review` en `main`); el banner del chat lo muestra 48 h.
- IA: pedir documentos nunca puede dejar en error un comprobante que apagado se leía, y un documento nunca queda en `rawText`: no
  volver a guardar lo parseado "menos `documento_*`" ni el texto crudo cuando se pidieron documentos (usar `_safeRawText`).
- En este repo no hay selector de origen ni cierre diario: los textos al cajero dicen solo "cargá a mano".
- #363 (réplica #244): un flujo NUEVO de carga manual que pueda recibir plata de una cuenta especial tiene que marcar la Transaction con
  `_dniCbuDepositAcct` (si no, esa plata no cuenta para el tope y la rotación se queda corta). La marca solo sirve SIN
  `metadata.movementId`. La clave de cuenta es la fila del panel: no reordenar las filas en el código. Hoy la única carga manual es
  `POST /api/admin/deposit`.
- Test: `node scripts/test-dni-cbu.js` (con control de mutación).

## 13. Registro compartido entre apps (#369, réplica #251 de AUTOREEMBOLSOSjygactivo) — APAGADO de fábrica

**👥 Lista de repetidos (solo lectura):** `sharedLedger.event()` copia a `repeats` (TTL 180 días) los avisos de `REPEAT_KINDS`; `repeats()` los junta con
`events` y `groupRepeats` une cuentas por comprobante. Ruta `GET /api/admin/shared-ledger/repeats`. No bloquea ni marca a nadie.

Varias apps comparten banco y cada una solo ve sus propias cargas: la misma transferencia se podía cargar en dos. Todas anotan en una base
de Mongo chica y aparte antes de acreditar. `src/services/sharedLedger.js` (acceso a esa base; ninguna función tira, contesta
`{unavailable}`; **copia byte a byte del origen**) + bloque `// ===== #251 REGISTRO COMPARTIDO` … `fin` de `server.js`. Segunda conexión de
mongoose, perezosa, `BANK_SHARED_URI` (se lee después de cargar los secrets).

- **Llaves:** `featureFlags.sharedLedger` (🏛️ Bancos — Configuración → 🔌 Funciones de banco) + `Config['sharedledger'].mode`: `warn` (de
  fábrica: avisa, no frena) | `block`. `_sharedMode()` lee las dos SIN memoria y en forma estricta: `featureFlags.isOn` da todo apagado por
  30 s si la base falla, y "frenar" se caería solo; acá vale el último modo conocido.
- **Colecciones:** `transfers` (`_id` = clave; `claimed` → `charged`; TTL 180 d), `receipts`, `unlinked` (3 d), `people`, `apps` (latido),
  `events`. Titulares, CUIT y CBU van como sha256; los usuarios, en claro.
- **Claves:** `c:<COELSA>` y `m:<banco>:<movementId>` (hgcash: el `id` del aviso tal cual; Finpro: `fp:<notificación>`). Todas o ninguna.
- **Nombre de la app:** `BANK_SHARED_APP` o el dominio de `PUBLIC_BASE_URL`, leída directo (`_sharedHostLabel`): `getPublicBaseUrl()` tiene un
  dominio fijo de respaldo. Un clon que comparta SSM sin `SSM_SKIP_KEYS=…,PUBLIC_BASE_URL` se llamaría igual y no habría protección.
- **Carga automática** (`hgcashAutoCarga`, hgcash y Finpro): `_sharedClaim` después del candado y del guard de duplicados y ANTES de reservar
  los bonos (si frena no hay nada que devolver). Si frena: suelta `HgcashCharge`, chat a ABIERTOS y `duplicate` + `sharedTakenBy` (ya cargada
  en otra) o `needs_review` (tomada sin terminar / base sin respuesta).
- **Cuándo se suelta:** falló antes de la plataforma, o `_sharedCleanReject` (4xx con código propio de la API o 422, sin configurar, monto inválido; un 403 HTML NO). Todo lo demás es
  dudoso y el reclamo queda: esta app la reintenta igual (lo propio se vuelve a conseguir, misma reference `vip-hg-…`), la otra no la carga.
- **Carga manual** (`POST /api/admin/deposit`; no hay transferencia elegida ni reserva previa): solo con el registro prendido,
  `_hgManualCandidate` (la búsqueda de `hgcashConsumeOnManualDeposit`, solo lectura) dice cuál se va a consumir y se reclama antes de los
  bonos. Tomada por otra ⇒ 409 `SHARED_TAKEN` y el cajero puede confirmar (`sharedForce`): carga sin consumir esa (`excludeIds`) y reclama la siguiente igual, si hay (#369b). Sin
  transferencia y en `block` se miran los comprobantes (COELSA, o titular + monto en 24 h). Base caída ⇒ carga con nota. Al acreditar se consume
  primero la reclamada (`preferId`). El panel confirma en los dos caminos: modal de Depósito y "aceptar comprobante".
- **`_sharedSyncTick` (1 min):** anota lo cargado (`sharedSync`: `ok` | `conflict` = POSIBLE CARGA DOBLE, nota en el chat), marca lo pendiente
  que cargó otra app (en `block` pasa a `duplicate`, salvo `_sharedDoubt`: un intento propio sin resolver ⇒ queda abierta con nota de POSIBLE CARGA DOBLE) y
  lee el historial de titulares (`Config['sharedledgerpeople']`, se reinicia al volver a prender). Índice `{direction, matchStatus, createdAt}`.
- **#369b:** `_sharedTakenSet` arma lo que se anota en una transferencia que tiene otra app (con duda no la cierra, salvo forzada). La carga a mano
  suelta con `_sharedManualRelease` (solo si sigue como se la vio) y sin respuesta clara anota `SIN CONFIRMAR:` (`_sharedManualDoubt`).
  `shadow_matched` (24 h) cuenta como candidata solo con el registro prendido. `_sharedNoteUnlinked` anota `c:<COELSA>` como cargada si hay un
  único comprobante que coincide y no se forzó. El ciclo anota primero lo más nuevo.
- **Soltar a mano:** Movimientos del banco → "🔓 Soltar" (admin general; más de 30 min y nunca algo cargado). **Sacar** una app sin señal: tarjeta 🔗.
- **No cubre:** `POST /api/movements/deposit` (no viene del banco), las fichas cargadas directo en 1girox, ni dos cargas a mano simultáneas de la misma transferencia dentro de esta app.
- Test: `node scripts/test-shared-ledger.js` (dos apps sobre una base común de mentira, código real; incluye claves y hashes del origen).
