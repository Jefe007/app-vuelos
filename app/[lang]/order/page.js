import Logo from '../../Logo';
import LangSwitch from '../../LangSwitch';
import OrderForm from './OrderForm';
import { getDict } from '@/lib/i18n';
import { pageMeta } from '@/lib/seo';
import { paymentMethods } from '@/lib/payments';

export const dynamic = 'force-dynamic'; // las formas de pago dependen de las variables de entorno

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = getDict(lang);
  return pageMeta(lang, '/order', t.meta.order, t.meta.orderDescription);
}

const clip = (v) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, 60) : '');

// Acepta los parámetros nuevos (from, to, type=round-trip) y los antiguos (desde, hacia, tipo=ida-y-vuelta).
export default async function OrderPage({ params, searchParams }) {
  const { lang } = await params;
  const sp = await searchParams;
  const round = sp?.type === 'round-trip' || sp?.tipo === 'ida-y-vuelta';
  return (
    <>
      <header className="subhead">
        <div className="wrap" style={{ justifyContent: 'space-between' }}><Logo lang={lang} /><LangSwitch lang={lang} path="/order" /></div>
      </header>
      <main className="wrap order-main" style={{ maxWidth: 1120, paddingTop: 28, paddingBottom: 80 }}>
        <OrderForm lang={lang} methods={paymentMethods()} initialRound={round} initialFrom={clip(sp?.from || sp?.desde)} initialTo={clip(sp?.to || sp?.hacia)} />
      </main>
    </>
  );
}
