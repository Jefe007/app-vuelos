import Logo from '../Logo';
import OrderForm from './OrderForm';

export const metadata = { title: 'Pedir reserva — VueloPuente' };

export default async function OrderPage({ searchParams }) {
  const sp = await searchParams;
  const initialRound = sp?.tipo === 'ida-y-vuelta';
  return (
    <>
      <header style={{ background: '#fff', borderBottom: '1px solid var(--line)' }}>
        <div className="wrap" style={{ padding: '14px 24px' }}><Logo /></div>
      </header>
      <main className="wrap order-main" style={{ maxWidth: 1120, padding: '32px 24px 80px' }}>
        <OrderForm initialRound={initialRound} />
      </main>
    </>
  );
}
