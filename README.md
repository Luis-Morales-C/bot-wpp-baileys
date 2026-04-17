# 🐾 Corteza Bot — WhatsApp Bot para Fundación Corteza Terrestre

Bot de WhatsApp para automatizar la atención al público de la **Fundación Corteza Terrestre** (Armenia, Quindío). Responde preguntas frecuentes sobre adopción, donaciones, voluntariado y más — sin necesidad de la API oficial de pago de Meta.

---

## ✨ ¿Qué hace?

- Muestra un menú interactivo con 9 opciones al escribir **"hola"** o **"menú"**
- Responde automáticamente preguntas sobre adopción, apadrinamiento, donaciones, voluntariado, productos y más
- Se **pausa automáticamente** cuando un voluntario responde manualmente (modo humano)
- Se **reconecta solo** si pierde la conexión
- Solo responde en **chats privados** (ignora grupos)

---

## 📋 Requisitos previos

Antes de empezar, asegúrate de tener instalado:

| Herramienta | Versión mínima | Descarga |
|-------------|---------------|----------|
| **Node.js** | v18 o superior | [nodejs.org](https://nodejs.org) |
| **npm** | v8 o superior | Viene incluido con Node.js |
| **Git** | Cualquiera | [git-scm.com](https://git-scm.com) |

> 💡 Para verificar si ya los tienes, abre una terminal y ejecuta:
> ```bash
> node --version
> npm --version
> ```

---

## 🚀 Instalación paso a paso

### 1. Clona el repositorio

```bash
git clone https://github.com/TU_USUARIO/corteza-bot.git
cd corteza-bot
```

### 2. Instala las dependencias

```bash
npm install
```

Esto descargará automáticamente todas las librerías necesarias (Baileys, pino, qrcode-terminal, etc.).

### 3. Inicia el bot

```bash
node index.js
```

### 4. Escanea el código QR

Al iniciar por primera vez, aparecerá un **código QR en la terminal**. Escanéalo con WhatsApp:

1. Abre WhatsApp en tu teléfono
2. Ve a **Ajustes → Dispositivos vinculados → Vincular dispositivo**
3. Escanea el QR que aparece en la terminal

✅ Una vez escaneado, verás el mensaje `🐾 ¡BOT CORTEZA TERRESTRE ACTIVO!`

> La sesión queda guardada en la carpeta `auth_info/`. La próxima vez que inicies el bot, **no necesitarás escanear el QR de nuevo**.

---

## 📁 Estructura del proyecto

```
corteza-bot/
├── index.js          # Código principal del bot
├── package.json      # Dependencias del proyecto
├── auth_info/        # Sesión de WhatsApp (se crea automáticamente)
└── README.md
```

---

## ⚙️ Variables de entorno

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `PORT`   | Puerto del servidor HTTP interno | `3000` |

En local no necesitas configurar nada. En producción (Render), el puerto se asigna automáticamente.

---

## ☁️ Despliegue gratuito en Render

Para tener el bot activo las 24 horas sin pagar:

### 1. Sube el código a GitHub
Asegúrate de que tu repositorio esté en GitHub (puede ser privado).

> ⚠️ **Importante:** Agrega `auth_info/` a tu `.gitignore` para no subir tu sesión de WhatsApp:
> ```
> auth_info/
> node_modules/
> ```

### 2. Crea el servicio en Render

1. Entra a [render.com](https://render.com) y crea una cuenta gratuita
2. Crea un nuevo **Web Service**
3. Conecta tu repositorio de GitHub
4. Configura así:

| Campo | Valor |
|-------|-------|
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `node index.js` |
| **Plan** | Free |

5. Haz clic en **Deploy**

### 3. Escanea el QR en los logs

En el panel de Render, ve a la pestaña **Logs** y busca el código QR para escanearlo con WhatsApp.

---

## 🔔 Keep-alive (evitar que el bot se duerma)

El plan gratuito de Render apaga el servicio tras 15 minutos de inactividad. Para evitarlo:

1. Entra a [uptimerobot.com](https://uptimerobot.com) y crea una cuenta gratuita
2. Crea un nuevo monitor de tipo **HTTP(s)**
3. Pega la URL de tu servicio en Render (ej. `https://corteza-bot.onrender.com`)
4. Configura el intervalo en **5 minutos**

✅ UptimeRobot hará un ping cada 5 minutos para mantener el bot activo, y además te avisará por correo si cae.

---

## 🗂️ Opciones del menú

| # | Opción | Descripción |
|---|--------|-------------|
| 1️⃣ | Adopción | Proceso, requisitos y enlace al centro de adopción |
| 2️⃣ | Apadrinamiento | Cómo apadrinar un peludo mensualmente |
| 3️⃣ | Donaciones | Cuentas bancarias y puntos de recolección |
| 4️⃣ | Voluntariado | Actividades y cómo participar |
| 5️⃣ | Productos Salvatore | Catálogo con precios |
| 6️⃣ | Plan Salvatón | Puntos de recolección en la ciudad |
| 7️⃣ | Emergencias y denuncias | Alcance de la fundación |
| 8️⃣ | Redes sociales | Links a Facebook, Instagram y web |
| 9️⃣ | Hablar con una persona | Pausa el bot para atención humana |

---

## ⚠️ Consideraciones importantes

- Este bot usa **Baileys**, una librería no oficial de WhatsApp. Funciona de forma estable, pero WhatsApp podría bloquear el número en caso de uso intensivo.
- Se recomienda usar un **número exclusivo para el bot**, no el personal de los voluntarios.
- El bot **no responde en grupos**, solo en chats privados.
- Si el número es bloqueado, solo hay que escanear el QR nuevamente con otro número.

---

## 🆘 Solución de problemas

**El bot no responde:**
- Verifica que el proceso esté corriendo (`node index.js`)
- Revisa que el QR haya sido escaneado correctamente

**Aparece un nuevo QR inesperadamente:**
- La sesión expiró o se corrompió. Es normal: escanea el nuevo QR y continúa.

**Error al instalar dependencias:**
- Asegúrate de tener Node.js v18 o superior: `node --version`

---

## 🤝 Contribuir

¿Quieres mejorar el bot? ¡Las contribuciones son bienvenidas!

1. Haz un fork del repositorio
2. Crea una rama: `git checkout -b mejora/nueva-funcionalidad`
3. Haz tus cambios y commitea: `git commit -m 'Agrega nueva funcionalidad'`
4. Abre un Pull Request

---

## 🌐 Links de la fundación

- 🌐 [cortezaterrestre.org](https://www.cortezaterrestre.org)
- 📘 [Facebook](https://www.facebook.com/cortezaterrestre/)
- 📸 [Instagram](https://www.instagram.com/Corteza_Terrestre)
- 🛍️ [Tienda Salvatore](https://www.instagram.com/Salvatore_tienda)

---

<p align="center">Hecho con ❤️ para los peludos de Armenia, Quindío 🐶🐱</p>
