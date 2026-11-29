# Duffel en VueloPuente

## Qué usamos y qué no
- **API de Duffel directa, desde el servidor** (`lib/duffel.js`). Es lo que crea la reserva real con PNR.
- **No usamos `@duffel/components`.** Ese paquete trae piezas de interfaz para vender boletos pagados: extras como equipaje y asientos (`DuffelAncillaries`), formulario de tarjeta y 3D Secure (`DuffelCardForm`, `DuffelPayments`) y vistas de ofertas. Una reserva temporal no lleva extras ni se paga a la aerolínea, y el cobro ya lo hace Stripe. Agregarlo solo sumaría peso y permisos de CSP sin aportar nada.

## Flujo
1. El cliente escribe origen y destino. La lista de aeropuertos sale de `/api/places`, que consulta `GET /places/suggestions` (el token se queda en el servidor).
2. Al pagar, `/api/checkout` confirma los códigos IATA y los guarda en la metadata de Stripe.
3. Stripe avisa al webhook. Este responde enseguida y después (`after()`) corre `lib/fulfill.js`:
   - lee la sesión fresca de Stripe (si ya tiene `duffel_order`, no hace nada: sin reservas duplicadas);
   - `POST /air/offer_requests` → se queda con la oferta más barata donde `payment_requirements.requires_instant_payment === false`;
   - `POST /air/orders` con `type: "hold"` → la aerolínea devuelve el PNR real (`booking_reference`);
   - guarda `duffel_order`, `pnr` y `vence` en la metadata de la sesión de Stripe;
   - manda el correo con el PNR y programa un recordatorio 6 h antes de que venza.
4. Si algo falla, no se inventa nada: te llega un correo "[Acción]" para crearla a mano en el panel de Duffel o reembolsar.

## Configurar el token (modo prueba)
1. En el panel de Duffel (app.duffel.com), activa **Test mode** (interruptor arriba).
2. Ve a **Developers → Access tokens → Create token**. Copia el token (empieza por `duffel_test_`). Solo se muestra una vez.
3. En Vercel: proyecto `vuelopuente` → **Settings → Environment Variables** → nombre `DUFFEL_ACCESS_TOKEN`, valor el token, entorno Production (y Preview si quieres) → **Save**.
4. Redeploy. No pegues el token en el chat ni en el código.

En modo prueba Duffel responde con la aerolínea ficticia **Duffel Airways (ZZ)**: los PNR de prueba no existen en aerolíneas reales y no sirven para viajar. Para PNR reales hace falta el token `duffel_live_` y la cuenta verificada.

## Antes de pasar a producción
- **Confirma con Duffel por escrito** que puedes crear holds que nunca se pagan y que dejas vencer. Si sus términos no lo permiten, pueden cerrar la cuenta.
- **El tiempo de vigencia lo pone cada aerolínea** (`payment_required_by`). Puede ser menos o más de 48 h. El correo muestra el vencimiento real; conviene revisar el texto "48 horas" de la web cuando veas los tiempos reales.
- No todas las rutas tienen ofertas con hold. Si no hay, llega el aviso "[Acción]".
- "Activar más tarde": hoy te avisa por correo para crearla el día elegido. Automatizarlo requiere un cron (Vercel Cron) que revise los pedidos programados.

## Variables
| Variable | Para qué |
|---|---|
| `DUFFEL_ACCESS_TOKEN` | Token de Duffel (`duffel_test_…` / `duffel_live_…`) |
| `PNR_CHECK_URL` | Opcional: enlace para verificar la reserva que aparece en el correo |
