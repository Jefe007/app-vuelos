// Pedidos pagados fuera de Stripe (cripto con NOWPayments). Stripe guarda sus pedidos en la metadata de la sesión;
// NOWPayments no, así que los guardamos en Postgres (Neon). Variable: DATABASE_URL.
import { neon } from '@neondatabase/serverless';

let _sql;
const sql = () => (_sql ||= neon(process.env.DATABASE_URL));
export const dbEnabled = () => Boolean(process.env.DATABASE_URL);

export async function createOrder({ id, provider, livemode, email, amountUsd, metadata }) {
  await sql()`INSERT INTO orders (id, provider, livemode, email, amount_usd, metadata) VALUES (${id}, ${provider}, ${livemode}, ${email}, ${amountUsd}, ${JSON.stringify(metadata)}::jsonb)`;
}

export async function getOrder(id) {
  const rows = await sql()`SELECT * FROM orders WHERE id = ${id}`;
  return rows[0] || null;
}

// Pasa el pedido de un estado a otro solo si sigue en el estado esperado. Devuelve la fila o null.
// Así, si el aviso de pago llega dos veces, solo uno lo procesa.
export async function transition(id, from, to) {
  const rows = await sql()`UPDATE orders SET status = ${to}, updated_at = now() WHERE id = ${id} AND status = ANY(${from}) RETURNING *`;
  return rows[0] || null;
}

export async function setProviderRef(id, ref) {
  await sql()`UPDATE orders SET provider_ref = ${ref}, updated_at = now() WHERE id = ${id}`;
}

export async function mergeMeta(id, meta) {
  const clean = Object.fromEntries(Object.entries(meta).map(([k, v]) => [k, String(v).slice(0, 500)]));
  await sql()`UPDATE orders SET metadata = metadata || ${JSON.stringify(clean)}::jsonb, updated_at = now() WHERE id = ${id}`;
}

// La fila con forma de sesión de Stripe, para reutilizar orderFromSession y la creación de la reserva.
export const asSession = (row) => ({
  id: row.id,
  livemode: row.livemode,
  payment_status: ['paid', 'fulfilled'].includes(row.status) ? 'paid' : 'unpaid',
  customer_email: row.email,
  amount_total: row.amount_usd * 100,
  currency: 'usd',
  metadata: row.metadata || {},
});
