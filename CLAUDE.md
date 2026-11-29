# VueloPuente — contexto del proyecto

Web de **onward tickets**: reservas de vuelo reales y temporales (PNR verificable, válidas 48 h, se cancelan solas) para prueba de salida en check-in, migración o visas. Inspirada en la estructura de volward.com, con marca, diseño y textos propios. "VueloPuente" es un nombre **provisional**.

Responde en español, directo y práctico.

## Estado actual
- **En producción:** https://vuelopuente.vercel.app — Vercel, team `jefe007s-projects`, proyecto `vuelopuente` (`prj_HxY30OIjpGG5McWIlQLKDpQ3iiCX`). Código en GitHub: `Jefe007/app-vuelos` (rama `main`). Falta conectar el repo al proyecto de Vercel (Settings → Git) para desplegar con `git push`.
- **Stack:** Next.js 15.5.29 (App Router, JS sin TypeScript), React 19.2, CSS plano en `app/globals.css` con tokens y modo oscuro automático; cuerpo con fuente del sistema y títulos con Bricolage Grotesque (`next/font`). Diseño: señalética de aeropuerto (azul noche + amarillo para la acción principal); la tarjeta de embarque del hero es también el inicio del pedido (`/order?desde=&hacia=`).
- **Stripe:** cuenta sandbox "Puente Vuela" (`acct_1Uglw3RuZxl3X6AH`, modo prueba). Webhook `we_1UgvF9RuZxl3X6AHccyla8jO` → `/api/stripe-webhook` con eventos `checkout.session.completed` y `checkout.session.async_payment_succeeded`.
- **Variables de entorno en Vercel (Production):** `STRIPE_WEBHOOK_SECRET` (ya puesta), `SITE_URL` (ya puesta), `STRIPE_SECRET_KEY` (**la pone el usuario a mano**, `sk_test_…`). Para correos: `RESEND_API_KEY`, `EMAIL_FROM` (remitente verificado), `SUPPORT_EMAIL`, `ORDER_NOTIFY_EMAIL`. Duffel: `DUFFEL_ACCESS_TOKEN`. Nunca pedir ni imprimir claves.

## Estructura
- `lib/config.js` — marca, precios (solo ida $14, ida y vuelta $21, activar más tarde +$2, cambio flexible +$7, por pasajero, máx. 4) y `calcTotal`. El servidor recalcula el precio; nunca confiar en el navegador.
- `app/page.js` — landing (hero con tarjeta de reserva de ejemplo, cómo funciona, comparativa, confianza, precios, países, FAQ, CTA, footer).
- `app/order/` — formulario en 3 pasos (ruta → pasajeros → revisar y pagar), con validación y resumen con el total. Pide nacimiento, sexo y teléfono internacional porque Duffel los exige.
- `app/api/checkout/route.js` — valida los datos y crea una sesión de Stripe Checkout por `fetch` (sin SDK). Los datos del pedido van en `metadata`. Sin `STRIPE_SECRET_KEY` responde 503.
- `app/api/stripe-webhook/route.js` — verifica la firma (HMAC, sin SDK) registra `PEDIDO_PAGADO {…}` y envía los correos de `lib/email.js` (confirmación al cliente + aviso interno). `sendPnrEmail` está listo para cuando exista el PNR real y programa un recordatorio 6 h antes del vencimiento.
- `lib/validate.js` (validación del pedido en servidor), `lib/ratelimit.js`, cabeceras de seguridad en `next.config.mjs`. Revisión completa en `SEGURIDAD.md`; pruebas con `npm test`.
- `app/gracias/page.js` — confirmación después del pago, con los pasos que siguen; `ClearOrder.js` borra el pedido guardado.
- El formulario guarda el pedido en `sessionStorage` (`vp-order`) para no perderlo si el usuario cancela en Stripe. En móvil hay una barra fija (`.mbar`) con total y botón principal.
- Build local en la nube de Claude: `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run build` (next/font descarga las fuentes de Google).

## Reglas del negocio (no negociables)
- Las reservas tienen que ser **reales** (PNR del sistema de la aerolínea). Nunca generar PNR, boletos ni PDFs inventados: eso es falsificación de documentos de viaje.
- No inventar cifras de clientes, reseñas, logos de Trustpilot ni testimonios.
- Mantener visible que es una reserva temporal y no un boleto emitido.

## Próximos pasos
1. Que el usuario agregue `STRIPE_SECRET_KEY` y redeploy; probar con la tarjeta `4242 4242 4242 4242`.
2. **Duffel**: integrado (`lib/duffel.js`, `lib/fulfill.js`, `/api/places`; guía en `DUFFEL.md`). Falta que el usuario ponga `DUFFEL_ACCESS_TOKEN` (test) en Vercel y probar de punta a punta. Antes de live, confirmar con Duffel por escrito que permite holds que nunca se pagan. Plan B: una agencia IATA con GDS.
3. Correos: ya programados. Falta crear la cuenta/dominio en Resend y poner las variables de entorno.
4. Marca definitiva, dominio propio, páginas de términos, privacidad y reembolsos, y el correo de contacto (hoy es `hola@example.com`).
5. Pasar a modo live en Stripe cuando la cuenta esté activada.
6. Conectar `Jefe007/app-vuelos` al proyecto de Vercel para desplegar con `git push`.

## Comandos
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```
