const { 
    makeWASocket, 
    useMultiFileAuthState, 
    DisconnectReason, 
    fetchLatestBaileysVersion 
} = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom'); 
const qrcode = require('qrcode-terminal');
const pino = require('pino');
const http = require('http');
const fs = require('fs');
const path = require('path');

http.createServer((req, res) => res.end('Bot activo 🐾')).listen(process.env.PORT || 3000);

const AUTH_FOLDER = 'auth_info';
const usuariosEnPausa = new Map();

const BIENVENIDA = `🐾 *¡Hola! Bienvenido/a a la Fundación Corteza Terrestre* 🐾

Somos una fundación dedicada al cuidado y protección de animales en Armenia, Quindío. Actualmente tenemos muchos peludos a nuestro cargo 🐶🐱

¿En qué te podemos ayudar hoy? Escribe el número de la opción:

1️⃣ Adopción
2️⃣ Apadrinamiento
3️⃣ Donaciones
4️⃣ Voluntariado
5️⃣ Productos Salvatore
6️⃣ Plan Salvatón
7️⃣ Emergencias y denuncias
8️⃣ Redes sociales y contacto
9️⃣ Hablar con una persona`;

const RESPUESTAS = {
    '1': `🐾 *ADOPCIÓN*

Para adoptar un animal de la fundación, el proceso es:

✅ Puedes venir a *conocer* los animales sin compromiso (sin llevártelos ese día).
✅ Si te interesa alguno, iniciamos el proceso que incluye:
   • Visita domiciliaria
   • Entrevista a toda la familia
   • Todos los miembros del hogar deben estar de acuerdo

💰 *Aporte económico:*
- Animales *menores de 6 meses:* debes pagar la esterilización por anticipado (se realiza al cumplir el sexto mes).
- Animales *mayores de 6 meses:* se entregan esterilizados, vacunados y con protección antipulgas. Aporte: *$80.000*

🐶 *Ver peludos en adopción:*
https://cortezaterrestre.org/centro-adopcion-mascotas

Escribe *menú* para volver al inicio.`,

    '2': `💛 *APADRINAMIENTO*

¡Apadrinar un peludo es una forma hermosa de ayudar sin adoptarlo!

- Varias personas pueden apadrinar el mismo animal 🐾
- Aporte *mínimo mensual: $50.000*
- Pagos por: Bancolombia, Davivienda, Nequi o Daviplata

📸 Como padrino recibirás fotos y videos del estado de tu peludo apadrinado.

¿Te interesa? Escríbenos y te contamos qué animales están disponibles.

Escribe *menú* para volver al inicio.`,

    '3': `❤️ *DONACIONES*

¡Gracias por querer apoyar a nuestros peludos!

🏦 *Cuentas bancarias:*
- Bancolombia Ahorros: *319 000 01585*
- Davivienda Ahorros: *1089 006 93624*

📍 *Puntos físicos de recolección:*
- Vozetto Publicidad — Cll 3ra #21-18
  Lunes a viernes: 8:00–12:00 y 2:00–6:00

📄 Todas las donaciones tienen derecho a *certificado de donación* (deducible de renta, 25%).

Escribe *menú* para volver al inicio.`,

    '4': `🙌 *VOLUNTARIADO*

¡Nos encanta contar con voluntarios! Puedes ayudar de varias formas:

🐾 *Un domingo al mes:*
Aseo, alimentación, paseos y tiempo con los animales.
Horario: 9:30 a.m. a 3:00 p.m.

🎉 *Recaudación de fondos:*
- Venta de rifas y souvenirs
- Apoyo en eventos (Caninatas, rutas en bici, jornadas de adopción)
- Recoger donaciones entre semana (si tienes vehículo)

¡Escríbenos para coordinar!

Escribe *menú* para volver al inicio.`,

    '5': `🛍️ *TIENDA SALVATORE*

Apoya a la fundación comprando nuestros productos:

- ☕ Mugs — $15.000
- 🧃 Termos — $25.730
- 👕 Camisetas — $35.000 / $40.000
- 📌 Botones 5.5 cm — $3.000
- 🧲 Imanes — $10.000
- 📅 Calendarios — $20.000
- 🧥 Buzos — $80.000
- 🖱️ Padmouse — $15.000

📸 *Catálogo en Instagram:*
https://www.instagram.com/Salvatore_tienda

Escribe *menú* para volver al inicio.`,

    '6': `♻️ *PLAN SALVATON*

Son puntos de recolección de donaciones en la ciudad.

¿Quieres que tu establecimiento sea un punto Salvatón?
¡Solo solicítalo y coordinamos la entrega! 🐾

Escríbenos para más información.

Escribe *menú* para volver al inicio.`,

    '7': `🚨 *EMERGENCIAS Y DENUNCIAS*

Nuestra capacidad es limitada y debemos proteger a los 38 peludos que ya tenemos a cargo.

✅ *Lo que sí hacemos:*
- Si encontramos un animal herido directamente, lo atendemos de inmediato.
- Apoyamos campañas de *esterilización gratuita*.

⚠️ Por experiencias previas, no podemos responsabilizarnos de emergencias reportadas por terceros sin acompañamiento.

Si tienes una situación específica, escríbenos y evaluamos caso a caso.

Escribe *menú* para volver al inicio.`,

    '8': `📱 *REDES SOCIALES Y CONTACTO*

🔵 *Facebook:*
https://www.facebook.com/cortezaterrestre/

📸 *Instagram Fundación:*
https://www.instagram.com/Corteza_Terrestre

🛍️ *Instagram Tienda:*
https://www.instagram.com/Salvatore_tienda

🌐 *Página Web:*
https://www.cortezaterrestre.org

Escribe *menú* para ver todas las opciones.`,

    '9': `👤 *ATENCIÓN PERSONALIZADA*

Un miembro de la fundación te responderá en el menor tiempo posible ⏳

¡Gracias por tu paciencia y por apoyar a nuestros peludos! 🐾❤️`
};

// ✅ Limpia la carpeta de sesión corrupta
function limpiarSesion() {
    try {
        if (fs.existsSync(AUTH_FOLDER)) {
            fs.rmSync(AUTH_FOLDER, { recursive: true, force: true });
            console.log('🧹 Sesión eliminada. Se generará un nuevo QR.');
        }
    } catch (e) {
        console.error('Error al limpiar sesión:', e);
    }
}

let intentosReconexion = 0;
const MAX_INTENTOS = 5;

async function conectar() {
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['Corteza Bot', 'Chrome', '1.0.0'],
        // ✅ Evita desconexiones por inactividad
        keepAliveIntervalMs: 30_000,
        // ✅ Reintenta envíos fallidos automáticamente
        retryRequestDelayMs: 2000,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log('\n✅ ESCANEA EL QR:\n');
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'close') {
            const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode;
            console.log(`⚠️ Conexión cerrada. Código: ${statusCode}`);

            // ✅ Sesión expirada o Bad MAC → limpiar y reconectar
            if (
                statusCode === DisconnectReason.loggedOut ||
                statusCode === 401 ||
                statusCode === 403 ||
                lastDisconnect?.error?.message?.includes('Bad MAC')
            ) {
                console.log('🔐 Sesión inválida o corrupta. Limpiando...');
                limpiarSesion();
                intentosReconexion = 0;
                setTimeout(conectar, 3000);
                return;
            }

            // ✅ Reconexión con límite de intentos
            if (intentosReconexion < MAX_INTENTOS) {
                intentosReconexion++;
                const espera = intentosReconexion * 3000;
                console.log(`🔄 Reintento ${intentosReconexion}/${MAX_INTENTOS} en ${espera / 1000}s...`);
                setTimeout(conectar, espera);
            } else {
                console.log('❌ Demasiados intentos fallidos. Limpiando sesión y reiniciando...');
                limpiarSesion();
                intentosReconexion = 0;
                setTimeout(conectar, 5000);
            }

        } else if (connection === 'open') {
            intentosReconexion = 0;
            console.log('\n🐾 ¡BOT CORTEZA TERRESTRE ACTIVO!');
        }
    });

    // ✅ Captura errores internos del socket sin crashear
    sock.ev.on('CB:stream:error', (err) => {
        console.error('🔴 Error de stream:', err?.message || err);
    });

    sock.ws?.on?.('error', (err) => {
        console.error('🔴 Error WebSocket:', err?.message || err);
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        const msg = messages[0];
        if (!msg?.message) return;

        const jid = msg.key.remoteJid;
        if (!jid || jid.endsWith('@g.us')) return;

        // --- LÓGICA DE PAUSA AUTOMÁTICA (MODO HUMANO) ---
        if (msg.key.fromMe) {
            usuariosEnPausa.set(jid, Date.now() + 60 * 60 * 1000);
            console.log(`👤 Respuesta manual detectada. Bot pausado para ${jid}`);
            return;
        }

        if (usuariosEnPausa.has(jid)) {
            const tiempoFinal = usuariosEnPausa.get(jid);
            if (Date.now() < tiempoFinal) {
                console.log(`🤫 Bot silenciado para ${jid} (Humano atendiendo)`);
                return;
            } else {
                usuariosEnPausa.delete(jid);
            }
        }

        const ahora = Date.now();
        const msgTime = msg.messageTimestamp * 1000;
        if (ahora - msgTime > 60000) return;

        const texto = (
            msg.message.conversation ||
            msg.message.extendedTextMessage?.text ||
            ''
        ).trim().toLowerCase();

        if (!texto) return;

        // ✅ Envío protegido con try/catch para no crashear el bot
        const enviar = async (txt) => {
            try {
                await sock.sendPresenceUpdate('composing', jid);
                await new Promise(r => setTimeout(r, 1000));
                await sock.sendMessage(jid, { text: txt });
            } catch (err) {
                console.error(`❌ Error al enviar mensaje a ${jid}:`, err?.message || err);
            }
        };

        console.log(`📩 [${jid}] dice: ${texto}`);

        // --- GESTIÓN DE OPCIÓN 9 ---
        if (texto === '9') {
            usuariosEnPausa.set(jid, Date.now() + 12 * 60 * 60 * 1000);
            await enviar(RESPUESTAS['9']);
            return;
        }

        const esMenu = ['hola', 'menu', 'menú', 'inicio', 'buenos', 'buenas'].some(p => texto.includes(p));

        if (esMenu) {
            await enviar(BIENVENIDA);
        } else if (RESPUESTAS[texto]) {
            await enviar(RESPUESTAS[texto]);
        } else if (texto.length < 15) {
            await enviar('No entendí esa opción 😅\n\nEscribe *menú* para ver las opciones.');
        }
    });
}

// ✅ Captura errores globales sin matar el proceso
process.on('uncaughtException', (err) => {
    console.error('💥 Error no capturado:', err?.message || err);
});

process.on('unhandledRejection', (reason) => {
    console.error('💥 Promesa rechazada:', reason?.message || reason);
});

conectar();