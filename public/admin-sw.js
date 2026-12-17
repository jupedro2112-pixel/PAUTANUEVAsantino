
/**
 * Service Worker para Admin Panel - Sala de Juegos
 * Maneja notificaciones push y caché de la app
 *
 * IMPORTANTE: Incrementar CACHE_VERSION en cada deploy para forzar
 * la invalidación del caché en dispositivos con la app instalada.
 */

// ============================================
// FIREBASE CLOUD MESSAGING — handler de background del panel admin.
// Sin esto, los push al admin con la app cerrada no se mostraban (este SW
// no importaba el SDK y no había handler de background).
// ============================================
try {
    importScripts('/lib/firebase/9.1.2/firebase-app-compat.js');
    importScripts('/lib/firebase/9.1.2/firebase-messaging-compat.js');
} catch (localImportErr) {
    console.warn('[SW-Admin] Firebase SDK local no disponible, cayendo a gstatic:', localImportErr && localImportErr.message);
    importScripts('https://www.gstatic.com/firebasejs/9.1.2/firebase-app-compat.js');
    importScripts('https://www.gstatic.com/firebasejs/9.1.2/firebase-messaging-compat.js');
}

const firebaseConfig = {
    apiKey: "AIzaSyAjZuVIxNY-SrnihkyNVupZ8AhXX6qxAxY",
    authDomain: "saladejuegos-673fa.firebaseapp.com",
    projectId: "saladejuegos-673fa",
    storageBucket: "saladejuegos-673fa.firebasestorage.app",
    messagingSenderId: "553123191180",
    appId: "1:553123191180:web:277eb460ef78dab8525ea9",
    measurementId: "G-3ZJRT0NCTE"
};
firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Bump this version with every deploy so the admin PWA always loads fresh code.
const CACHE_VERSION = 'v101'; // v101: 👥 quiénes usan el mismo comprobante en varias apps · v100: 'Soltar' del registro compartido dice qué pasó (#369b) · v99: 🔗 registro compartido entre apps en 🏛️ Bancos — Configuración (apagado de fábrica) (#369, réplica #251) · v98: card '🤖 Rollover de los bonos del piloto automático' en COMANDOS (#367) · v97: 🪪 CBU por DNI — hasta 3 cuentas especiales con tope diario / mensual y rotación (#363, réplica #244) · v96: 🔌 CBU por DNI se prende en 🏛️ Bancos — Configuración (tarjeta 🪪 movida de COMANDOS) (#362, réplica #245) · v95: 🪪 CBU por DNI — la recorrida que el server corta muestra solo el motivo (sin el "Listo" encima) y cartel del chat sin "otro banco" (#361b / #361c, réplica #242d) // v94: 🪪 CBU por DNI — tarjeta en COMANDOS, cartel "🏦 CBU ESPECIAL" en el chat y distintivo en Usuarios (función apagada de fábrica) (#361) // v93: sección 🏆 Sorteos + botón 'Explicación del sorteo' en el chat (función apagada de fábrica) (#360) // v92: botón Guardar del bono general solo para el admin general (#359b) // v91: card '🎉 Bono general de carga' en COMANDOS + etiqueta en Transacciones (#359, réplica #267/#268/#270 de BUFFALOGIROX) // v90: correcciones de la auditoría del #358 (aviso 'SALIÓ POR', cuentas sin webhook marcadas, moneda y estado al fijar la cuenta) (#358c, réplica #223c de AUTOREEMBOLSOSjygactivo) // v89: '💸 ¿De qué CUENTA salen los retiros?' (en uso / fija / la de más saldo), saldos por cuenta y '🏦 Elegir cuenta' en cada retiro (#358, réplica #223 de AUTOREEMBOLSOSjygactivo) // v88: regalo a un jugador con bono activo → se UNIFICA con el bono anterior (radios en la card Rollover GLOBAL), tarjetas 'Regalos que 1girox muestra como Carga' y 'Bonos anteriores unificados' en Transacciones (#354–#357, réplica #236–#239 de CARGASGIROXactivo) // v87: anti pago doble entre cuentas/bancos, cartel de pago con banco y cuenta (SALE POR), sacar una cuenta de la rotación, cartel del retiro con VERIFICANDO / EN PROCESO / FALLADO (#351–#353, réplica #219–#221 de AUTOREEMBOLSOSjygactivo) // v86: cambiar la cuenta en uso desde cualquier pantalla + registro de quién la cambió (#350) // v85: Finpro como segundo banco (hasta 3 cuentas), Bancos automáticos, rotación automática de cuentas, barra única de cuentas y pagar un retiro con el otro banco (#349, réplica #202–#216 de AUTOREEMBOLSOSjygactivo) // v84: sección propia 🏛️ Bancos — Configuración debajo de COMANDOS con todo lo de bancos (#348, réplica #224 de CARGASGIROXactivo) // v83: hasta 3 cuentas hgcash con cuenta ACTIVA rotable con un botón, cargas automáticas por todas/solo la en uso y pausa por cuenta (#347, réplica #223/#223b de CARGASGIROXactivo) // v80: Centro de avisos, Revisión semanal y card del piloto automático en Cronograma (#340) // v79: Historias (manuales) + Cronograma historias (automáticas) (#339) // v78: Alertas de estafa + Datos IA 🔒 (secciones, caso, clave propia en COMANDOS) (#338) // v77: COMANDOS → Funciones (interruptores de la réplica PICA ROJA) + Registro de clientes; menú del sistema anterior abajo (#337) // v76: lotes de fichas con RECLAMO (resumen reclamaron / sin reclamar) (#330) // v75: programar desde 'Redactar notificación' + calendario con TODAS las notificaciones (avisos push, lotes a mano, plantillas automáticas) (#191) // v74: vuelve el compositor '✉️ Redactar notificación' (todos con app / por lote desde usuario N°) (#328) // v73: 📅 Cronograma: campañas programadas, calendario mensual, tandas, rangos de días/fechas y comparativo semanal (réplica #190 de AUTOREEMBOLSOSjygactivo) // v72: tope propio por lote (% completo hasta $X + Y% del resto) (réplica #189 de AUTOREEMBOLSOSjygactivo) // v71: texto del secreto hgcash (el de AWS ya no se acepta, #323). v70: reenvio de avisos hgcash a otras paginas desde el panel (#322, espec #326). v69: credenciales hgcash (token + secreto) desde el panel (#320). v68: referidos 2.0 — actividad, ranking, netwin por referido, niveles de % y card del % plano (#317). v67: campo 'Altas NUEVAS van a la campaña' (desvio, #315). v66: seccion 'Volvieron por pauta' (#312). v65: lotes: tope del % en el cartel, horas para usar el bono tras canjear, resumen canjeo/cargo/vencio (#311). v64: ruleta diaria: ventana de dias para las cargas minimas. v63: ruleta diaria: % VENCIDO (24 h) en historial y totales. v62: chip NEW solo emoji + emoji de modo de carga (⚡/💬) al final del nombre en la lista de chats. v61: marca '1a CARGA HOY' (usuario nuevo del dia) en la lista de chats. v60: ruleta diaria muestra % EXTRA aplicados (quien/cuando/cuanto) + bonos aplicados en carga como Bonificacion. v59: rangos de reembolso con DIARIO (escalera, minimo, interruptor). v58: etiqueta CARGA MANUAL / AUTO al lado del nombre en el chat. v57: reiniciar ruleta (bienvenida/diaria) para UN usuario (pruebas) en el chat y en la seccion Ruleta. v56: banner 'BIENVENIDA: cobró el 100% de 1ª carga — ruleta USADA'. v55: tope del bono 100% (hasta $ + % del resto) en la card de 1ª carga + aviso ruleta solo auto-registro. v54: iconos banco/titular en el banner de multicuenta. v53: card Rollover GLOBAL de bonos (x0/x2/x3/x5/x10). v52: sesion deslizante (token cada 30 min, re-auth del socket sin recargar). v51: transacciones con origen (ruleta diaria/bienvenida, cashback, lote...) + labels rakeback/VIP. v50: lote 'solo aviso' + compositor/difusion viejos ocultos. v49: rollover propio del % automatico del lote. v48: lote con regalo — % AUTOMATICO en la carga (primera/todas + franja horaria) + audiencia por segmento
// v46: // v46: banner de RULETA de bienvenida en el chat (pendiente/usado/acreditado + marcar usado) y refresco tras carga
// v45: // v45: FIX sonido fantasma (solo suena con mensajes REALES del cliente, no los de sistema) + sacada la seccion Comunidad (derivar + pestana + alertas)
const CACHE_NAME = 'admin-sala-' + CACHE_VERSION;

// Only pre-cache stable assets (icons rarely change).
const PRECACHE_URLS = [
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png'
];

// Main admin files that must always be fetched fresh from the network after a
// redeploy so admins never run stale admin.js code.
function isNetworkFirst(url) {
    return (
        url.includes('/adminprivado2026/') ||
        url.includes('admin.js') ||
        url.includes('admin.css') ||
        url.includes('manifest.json')
    );
}

// Verifica si una URL pertenece a Cloudflare u otros dominios de seguridad
// que NUNCA deben pasar por el caché del SW.
function isCloudflareOrSecurityUrl(url) {
    try {
        const parsed = new URL(url);
        return (
            parsed.hostname === 'challenges.cloudflare.com' ||
            parsed.hostname.endsWith('.cloudflare.com') ||
            parsed.pathname.startsWith('/cdn-cgi/')
        );
    } catch (e) {
        return false;
    }
}

// Instalación del Service Worker
self.addEventListener('install', (event) => {
    console.log('[SW-Admin] Instalando Service Worker', CACHE_VERSION);
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW-Admin] Pre-cacheando recursos estables');
                return cache.addAll(PRECACHE_URLS);
            })
            .catch((err) => {
                console.log('[SW-Admin] Error al pre-cachear:', err);
            })
    );
    
    self.skipWaiting();
});

// Activación del Service Worker
self.addEventListener('activate', (event) => {
    console.log('[SW-Admin] Service Worker activado', CACHE_VERSION);
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('[SW-Admin] Eliminando cache antiguo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    self.clients.claim();
});

// Interceptar fetch requests
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') {
        return;
    }

    const url = event.request.url;

    // CLOUDFLARE FIX: nunca interceptar navigation requests.
    // Igual que en firebase-messaging-sw.js: si el SW intercepta una
    // navegación y Cloudflare redirige a challenges.cloudflare.com,
    // el challenge falla porque la respuesta se sirve en el contexto URL
    // incorrecto. Dejando pasar las navegaciones, el challenge se resuelve
    // correctamente y la pantalla de "red incompatible" desaparece.
    if (event.request.mode === 'navigate') {
        console.log('[SW-Admin] Navigation request - pasando al navegador nativo:', url);
        return;
    }

    // Excluir URLs de Cloudflare y seguridad.
    if (isCloudflareOrSecurityUrl(url)) {
        console.log('[SW-Admin] URL de seguridad excluida del caché:', url);
        return;
    }

    if (url.includes('/api/') || 
        url.includes('/socket.io/')) {
        return;
    }

    if (isNetworkFirst(url)) {
        // Network-first con `cache: 'no-store'`: ignora el caché HTTP del
        // navegador para que admin.js / index.html / admin.css siempre lleguen
        // frescos del servidor tras un deploy (el caché del SW queda solo como
        // respaldo offline).
        event.respondWith(
            fetch(event.request, { cache: 'no-store' })
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        // Only cache same-origin ('basic') responses.
                        // Opaque cross-origin responses are excluded intentionally
                        // to avoid caching errors or security issues.
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, responseToCache);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    console.log('[SW-Admin] Red no disponible, buscando en caché:', url);
                    return caches.match(event.request);
                })
        );
    } else {
        // Cache-first for icons and other stable assets.
        event.respondWith(
            caches.match(event.request)
                .then((response) => {
                    if (response) {
                        return response;
                    }
                    return fetch(event.request)
                        .then((networkResponse) => {
                            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                                return networkResponse;
                            }
                            const responseToCache = networkResponse.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseToCache);
                                });
                            return networkResponse;
                        });
                })
                .catch(() => undefined)
        );
    }
});

// Notificaciones en background del panel admin (FCM SDK). Cuando el admin
// tiene la app cerrada, FCM entrega el mensaje acá y se muestra la notif.
messaging.onBackgroundMessage((payload) => {
    console.log('[SW-Admin] Notificación en background:', payload);
    const notif = (payload && payload.notification) || {};
    const webNotif = (payload && payload.webpush && payload.webpush.notification) || {};
    const data = (payload && payload.data) || {};
    const title = notif.title || webNotif.title || 'Panel Admin';
    const body = notif.body || webNotif.body || 'Tenés una notificación nueva';
    const icon = notif.icon || webNotif.icon || '/icons/icon-192x192.png';
    return self.registration.showNotification(title, {
        body: body,
        icon: icon,
        badge: '/icons/icon-192x192.png',
        tag: data.tag || 'admin-notification',
        data: data,
        vibrate: [200, 100, 200]
    });
});

// Manejar click en notificación
self.addEventListener('notificationclick', (event) => {
    console.log('[SW-Admin] Click en notificación:', event);
    
    event.notification.close();
    
    const notificationData = event.notification.data;
    let url = '/adminprivado2026/';
    
    if (notificationData && notificationData.url) {
        url = notificationData.url;
    }
    
    if (event.action === 'close') {
        return;
    }
    
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((clientList) => {
                for (const client of clientList) {
                    if (client.url.includes('/adminprivado2026/') && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow(url);
                }
            })
    );
});

// Escuchar mensajes desde la app
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    // NOTA: el handler SHOW_NOTIFICATION fue removido junto con el handler
    // 'push' manual. La app admin no postMessage-ea al SW para mostrar
    // notificaciones; usa el SDK FCM (background) o muestra UI in-app
    // (foreground). Este listener solo gestiona SKIP_WAITING.
});

console.log('[SW-Admin] Service Worker cargado', CACHE_VERSION);

