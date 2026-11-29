# VueloPuente — contexto del proyecto

Web de **onward tickets**: reservas de vuelo reales y temporales (PNR verificable, válidas 48 h, se cancelan solas) para prueba de salida en check-in, migración o visas. Inspirada en la estructura de volward.com, con marca, diseño y textos propios. "VueloPuente" es un nombre **provisional**.

Responde en español, directo y práctico.

## Estado actual
- **En producción:** https://vuelopuente.vercel.app — Vercel, team `jefe007s-projects`, proyecto `vuelopuente` (`prj_HxY30OIjpGG5McWIlQLKDpQ3iiCX`). Se despliega subiendo archivos (no hay repo Git conectado todavía).
- **Stack:** Next.js 15.5.29 (App Router, JS sin TypeScript), React 19.2, CSS plano en `app/globals.css`, fuentes Inter + Space Grotesk vía `next/font`.
- **Stripe:** cuenta sandbox "Puente Vuela" (`acct_1Uglw3RuZxl3X6AH`, modo prueba). Webhook `we_1UgvF9RuZxl3X6AHccyla8jO` → `/api/stripe-webhook` con eventos `checkout.session.completed` y `checkout.session.async_payment_succeeded`.
- **Variables de entorno en Vercel (Production):** `STRIPE_WEBHOOK_SECRET` (ya puesta), `SITE_URL` (ya puesta), `STRIPE_SECRET_KEY` (**la pone el usuario a mano**, `sk_test_…`). Nunca pedir ni imprimir claves.

## Estructura
- `lib/config.js` — marca, precios (solo ida $14, ida y vuelta $21, activar más tarde +$2, cambio flexible +$7, por pasajero, máx. 4) y `calcTotal`. El servidor recalcula el precio; nunca confiar en el navegador.
- `app/page.js` — landing (hero con tarjeta de reserva de ejemplo, cómo funciona, comparativa, confianza, precios, países, FAQ, CTA, footer).
- `app/order/` — formulario en 3 pasos (ruta → pasajeros → revisar y pagar), con validación y resumen con el total.
- `app/api/checkout/route.js` — valida los datos y crea una sesión de Stripe Checkout por `fetch` (sin SDK). Los datos del pedido van en `metadata`. Sin `STRIPE_SECRET_KEY` responde 503.
- `app/api/stripe-webhook/route.js` — verifica la firma (HMAC, sin SDK) y registra `PEDIDO_PAGADO {…}` en los logs de Vercel.
- `app/gracias/page.js` — confirmación después del pago, con los pasos que siguen; `ClearOrder.js` borra el pedido guardado.
- El formulario guarda el pedido en `sessionStorage` (`vp-order`) para no perderlo si el usuario cancela en Stripe. En móvil hay una barra fija (`.mbar`) con total y botón principal.
- Build local en la nube de Claude: `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run build` (next/font descarga las fuentes de Google).

## Reglas del negocio (no negociables)
- Las reservas tienen que ser **reales** (PNR del sistema de la aerolínea). Nunca generar PNR, boletos ni PDFs inventados: eso es falsificación de documentos de viaje.
- No inventar cifras de clientes, reseñas, logos de Trustpilot ni testimonios.
- Mantener visible que es una reserva temporal y no un boleto emitido.

## Próximos pasos
1. Que el usuario agregue `STRIPE_SECRET_KEY` y redeploy; probar con la tarjeta `4242 4242 4242 4242`.
2. **Duffel** (proveedor elegido): crear la "hold order" desde el webhook (`payment_requirements.requires_instant_payment === false`) y mandar el PNR por correo. Antes, confirmar con Duffel por escrito que permite holds que nunca se pagan. Plan B: una agencia IATA con GDS.
3. Envío de correo con el PNR (Resend está disponible como conector).
4. Marca definitiva, dominio propio, páginas de términos, privacidad y reembolsos, y el correo de contacto (hoy es `hola@example.com`).
5. Pasar a modo live en Stripe cuando la cuenta esté activada.
6. Conectar un repo de GitHub a Vercel para desplegar con `git push`.

## Comandos
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```
