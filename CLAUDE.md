# OnwardTicketNow — contexto del proyecto

Web de **onward tickets**: reservas de vuelo reales y temporales (PNR verificable, válidas 48 h, se cancelan solas) para prueba de salida en check-in, migración o visas. Inspirada en la estructura de volward.com, con marca, diseño y textos propios. Marca: **OnwardTicketNow** (antes "VueloPuente", nombre provisional). Sitio bilingüe: inglés en `/en` (por defecto) y español en `/es`.

Responde en español, directo y práctico.

## Estado actual
- **En producción:** https://www.onwardticketnow.com (el dominio sin www redirige a www; `vuelopuente.vercel.app` redirige las páginas al dominio nuevo, pero sus `/api/` siguen funcionando para el webhook de Stripe). Vercel, team `jefe007s-projects`, proyecto `vuelopuente` (`prj_HxY30OIjpGG5McWIlQLKDpQ3iiCX`). Código en GitHub: `Jefe007/app-vuelos` (rama `main`). Conectado a Vercel: cada push a `main` despliega a producción.
- **Stack:** Next.js 15.5.29 (App Router, JS sin TypeScript), React 19.2, CSS plano en `app/globals.css` con tokens y modo oscuro automático; cuerpo con fuente del sistema y títulos con Bricolage Grotesque (`next/font`). Diseño: señalética de aeropuerto (azul noche + amarillo para la acción principal); la tarjeta de embarque del hero es también el inicio del pedido (`/{lang}/order?from=&to=`).
- **Stripe:** cuenta sandbox "Puente Vuela" (`acct_1Uglw3RuZxl3X6AH`, modo prueba). Webhook `we_1UgvF9RuZxl3X6AHccyla8jO` → `/api/stripe-webhook` con eventos `checkout.session.completed` y `checkout.session.async_payment_succeeded`.
- **Variables de entorno en Vercel (Production):** `STRIPE_WEBHOOK_SECRET` (ya puesta), `SITE_URL` (debe ser `https://www.onwardticketnow.com`), `STRIPE_SECRET_KEY` (**la pone el usuario a mano**, `sk_test_…`). Para correos: `RESEND_API_KEY`, `EMAIL_FROM` (remitente verificado), `SUPPORT_EMAIL`, `ORDER_NOTIFY_EMAIL`. Duffel: `DUFFEL_ACCESS_TOKEN`. Nunca pedir ni imprimir claves.

## Estructura
- **Idiomas:** `lib/i18n/en.js` y `lib/i18n/es.js` tienen todos los textos (web, errores del servidor, Stripe y correos al cliente). Las páginas viven en `app/[lang]/` (`/en`, `/es`, `/{lang}/order`, `/{lang}/thanks`). `middleware.js` manda `/` y las rutas sin idioma al idioma guardado (cookie `lang`) o al del navegador. Para añadir un texto, ponlo en los dos diccionarios.
- **SEO e IA:** `pageMeta()` en `lib/seo.js` (título, descripción, canonical/hreflang, Open Graph con imagen) para cada página nueva. Imagen para redes por idioma en `app/[lang]/opengraph-image.js`, `app/apple-icon.js`, `public/logo.png`. `app/sitemap.js` (lastmod = fechas reales en `config.js`/`countries.js`, nunca la del build), `app/robots.js` (permite buscadores y bots de IA, solo bloquea `/api/`), `/llms.txt` (`app/llms.txt/route.js`, se genera con precios, FAQ y destinos). JSON-LD con `@graph` (Organization, WebSite, Service, FAQPage, BreadcrumbList; sin reseñas). El dominio canónico está en `CANONICAL` (`lib/config.js`).
- **Destinos:** `lib/countries.js` (textos en y es, prudentes y remitiendo a la fuente oficial) → `/{lang}/onward-ticket` y `/{lang}/onward-ticket/{slug}`. Para añadir un país, añádelo ahí (y su `chip` si sale en la portada).
- **Legales:** `lib/legal.js` → `/{lang}/terms`, `/privacy`, `/refunds`. Son BORRADOR: con `LEGAL_REVIEWED = false` (`config.js`) muestran aviso, llevan noindex y no salen en sitemap ni llms.txt. Empresa: To Bless (`LEGAL_NAME`), San Cristóbal, Táchira, Venezuela; ley de Venezuela. Plazos puestos por defecto (respuesta a reembolsos 2 días hábiles, datos de pasajeros máx. 12 meses): confirmarlos con el dueño.
- `lib/config.js` — marca, dominio canónico, correo de contacto, precios (solo ida $14, ida y vuelta $21, activar más tarde +$2, cambio flexible +$7, por pasajero, máx. 4) y `calcTotal`. El servidor recalcula el precio; nunca confiar en el navegador.
- `app/[lang]/page.js` — landing (hero con tarjeta de reserva de ejemplo, cómo funciona, comparativa, confianza, precios, países, FAQ, CTA, footer).
- `app/[lang]/order/` — formulario en 3 pasos (ruta → pasajeros → revisar y pagar), con validación y resumen con el total. Pide nacimiento, sexo y teléfono internacional porque Duffel los exige.
- `app/api/checkout/route.js` — valida los datos y crea una sesión de Stripe Checkout por `fetch` (sin SDK). Los datos del pedido van en `metadata`. Sin `STRIPE_SECRET_KEY` responde 503.
- `app/api/stripe-webhook/route.js` — verifica la firma (HMAC, sin SDK) registra `PEDIDO_PAGADO {…}` y envía los correos de `lib/email.js` (confirmación al cliente + aviso interno). `sendPnrEmail` está listo para cuando exista el PNR real y programa un recordatorio 6 h antes del vencimiento. El correo del PNR lleva adjunta la reserva en PDF (`lib/pdf.js`, con `pdf-lib`, en el idioma del cliente) generada solo con datos reales de la orden de Duffel.
- `lib/validate.js` (validación del pedido en servidor), `lib/ratelimit.js`, cabeceras de seguridad en `next.config.mjs`. Revisión completa en `SEGURIDAD.md`; pruebas con `npm test`.
- `app/[lang]/thanks/page.js` — confirmación después del pago, con los pasos que siguen; `ClearOrder.js` borra el pedido guardado.
- El formulario guarda el pedido en `sessionStorage` (`vp-order`) para no perderlo si el usuario cancela en Stripe. En móvil hay una barra fija (`.mbar`) con total y botón principal.
- Build local en la nube de Claude: `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run build` (next/font descarga las fuentes de Google).

## Reglas del negocio (no negociables)
- Las reservas tienen que ser **reales** (PNR del sistema de la aerolínea). Nunca generar PNR, boletos ni PDFs inventados: eso es falsificación de documentos de viaje.
- No inventar cifras de clientes, reseñas, logos de Trustpilot ni testimonios.
- Mantener visible que es una reserva temporal y no un boleto emitido.

## Próximos pasos
1. **Duffel**: integrado (`lib/duffel.js`, `lib/fulfill.js`, `/api/places`; guía en `DUFFEL.md`), token de prueba puesto. Probar de punta a punta con teléfono +código de país. Antes de live, confirmar con Duffel por escrito que permite holds que nunca se pagan. Plan B: una agencia IATA con GDS.
2. Correos: Resend activo con dominio verificado. Contacto público `support@onwardticketnow.com` (`CONTACT_EMAIL`), reenviado al Gmail del dueño con ImprovMX (MX y SPF en la raíz del DNS de Vercel; Resend usa `send.` y `resend._domainkey`).
3. Revisar y completar los textos legales y poner `LEGAL_REVIEWED = true`. Opcional: `boletodesalida.com` redirigiendo a `/es`.
4. Pasar a modo live en Stripe cuando la cuenta esté activada.

## Comandos
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```
