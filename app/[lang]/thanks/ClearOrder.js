'use client';
import { useEffect } from 'react';

// Borra el pedido guardado en el navegador una vez pagado.
export default function ClearOrder() {
  useEffect(() => { try { sessionStorage.removeItem('vp-order'); } catch {} }, []);
  return null;
}
