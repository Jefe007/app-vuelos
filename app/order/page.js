import Logo from '../Logo';
import OrderForm from './OrderForm';

export const metadata = { title: 'Pedir reserva — VueloPuente' };

const clip = (v) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, 60) : '');

export default async function OrderPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <>
      <header className="subhead">
        <div className="wrap"><Logo /></div>
      </header>
      <main className="wrap order-main" style={{ maxWidth: 1120, paddingTop: 28, paddingBottom: 80 }}>
        <OrderForm initialRound={sp?.tipo === 'ida-y-vuelta'} initialFrom={clip(sp?.desde)} initialTo={clip(sp?.hacia)} />
      </main>
    </>
  );
}
