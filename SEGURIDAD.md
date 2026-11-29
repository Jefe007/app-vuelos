# Revisión de seguridad — VueloPuente (29 nov 2026)

Pruebas automáticas: `npm test` (22 pruebas; las de HTTP necesitan el servidor en marcha, ver cabecera de `tests/security.test.mjs`). Resultado: 22/22 pasan. `npm audit`: 0 vulnerabilidades.

## Hallazgos y correcciones
| # | Riesgo | Antes | Ahora |
|---|---|---|---|
| 1 | Página /gracias decía "pago recibido" a cualquiera | No verificaba la sesión | Consulta a Stripe si `session_id` está pagada; valida el formato del id |
| 2 | Dependencias con vulnerabilidades altas (postcss, sharp) | 3 avisos de `npm audit` | `overrides` de postcss y sharp actualizado: 0 avisos |
| 3 | Sin cabeceras de seguridad | Ninguna | CSP, HSTS, X-Frame-Options/frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy, COOP; sin `X-Powered-By` |
| 4 | Checkout aceptaba peticiones de cualquier sitio | Sin control de origen | Rechaza `Origin` ajeno (403) y content-type no JSON (415) |
| 5 | Abuso del endpoint de pago | Sin límites | 10 intentos/min por IP (en memoria) y cuerpo máx. 8 KB |
| 6 | Fechas sin validar en el servidor | Solo formato | No pasadas, máx. 1 año, regreso ≥ salida, activación ≤ salida |
| 7 | Booleanos "truthy" | `"false"` contaba como `true` | Solo `true` real |
| 8 | Texto libre con HTML/controles | Solo quitaba saltos de línea | Quita `<>`, controles y espacios repetidos; correo validado más estricto |
| 9 | XSS en correos | No había correos | Todo dato del cliente se escapa en el HTML |
| 10 | Webhook: parseo frágil de la firma | `split('=')` y JSON sin try | Firma estricta (hex de 64), cuerpo máx. 512 KB, JSON protegido, tolerancia 5 min |
| 11 | Correos duplicados si Stripe reintenta | — | `Idempotency-Key` por sesión en Resend |
| 12 | Errores de Stripe filtrados | Mensaje de Stripe en logs | Solo tipo y código; al cliente un mensaje genérico |

## Pendiente (no se puede resolver solo con código)
- **Límite de intentos global:** el actual es por instancia. Para algo robusto, activar reglas de rate limit en el Firewall de Vercel o usar Upstash/KV.
- **Next 16:** la versión 15.5 está al día de parches; planear la migración a 16 cuando convenga.
- **Datos personales:** los pedidos viven en metadata de Stripe y en los logs de Vercel (nombre, nacionalidad, correo). Publicar política de privacidad y no reenviar logs a terceros.
- **Claves:** guardarlas solo en variables de entorno de Vercel. Rotar `STRIPE_WEBHOOK_SECRET` si alguna vez se compartió.
- **Dominio propio y SPF/DKIM** en Resend para que los correos no caigan en spam.
