// Qué formas de pago están disponibles ahora mismo. Reglas de seguridad:
//  - El modo de pago (real/prueba) tiene que coincidir con el de Duffel; si no, un pago real recibiría un PNR de prueba
//    o un pago de prueba crearía una reserva real.
//  - En modo prueba solo se puede pagar con ALLOW_TEST_CHECKOUT=1 (para que ningún cliente real pague en prueba).
import { duffelEnabled, isTestToken } from './duffel.js';
import { npEnabled, npSandbox } from './nowpayments.js';
import { dbEnabled } from './db.js';

const allowTest = () => process.env.ALLOW_TEST_CHECKOUT === '1';
const modeOk = (test) => (test ? allowTest() : true) && (!duffelEnabled() || test === isTestToken());

export function stripeTest() {
  const k = process.env.STRIPE_SECRET_KEY || '';
  return k.startsWith('sk_test_') || k.startsWith('rk_test_');
}

export function paymentMethods() {
  return {
    card: Boolean(process.env.STRIPE_SECRET_KEY) && modeOk(stripeTest()),
    crypto: npEnabled() && dbEnabled() && modeOk(npSandbox()),
  };
}
