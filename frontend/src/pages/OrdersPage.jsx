import React from 'react';
import { useStore } from '../context/StoreContext';
import { ordersApi } from '../services/api';

const money = n => 'Rs ' + Number(n).toLocaleString('en-PK');

export default function OrdersPage() {
  const { state, notify, navigate, loadOrders } = useStore();
  async function cancel(id) {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await ordersApi.cancel(id);
      notify('Order cancelled');
      await loadOrders();
    } catch (error) { notify(error.message, false); }
  }
  return (
    <>
      <section className="section-heading"><div><span className="eyebrow">PURCHASE HISTORY</span><h2>Your orders</h2></div></section>
      {state.orders.length ? <div className="order-list">{state.orders.map(order => (
        <article className="panel order-card" key={order.id}>
          <div className="order-top"><div><span className="eyebrow">ORDER NUMBER</span><h3>#{order.id}</h3></div><span className={`status ${String(order.status).toLowerCase()}`}>{order.status}</span></div>
          <p className="muted">{new Date(order.date).toLocaleString()}</p>
          <p>{order.items.map(item => `${item.name} × ${item.qty}`).join(', ')}</p>
          <div className="order-bottom"><span>{order.paymentMethod} · {order.city}</span><strong>{money(order.total)}</strong></div>
          <button className="text-button danger" onClick={() => cancel(order.id)}>Cancel order</button>
        </article>
      ))}</div> : <section className="panel empty-cart"><div className="empty-icon">📦</div><h2>No orders yet</h2><p className="muted">Your placed orders will be listed here.</p><button className="button primary" onClick={() => navigate('shop')}>Explore products</button></section>}
    </>
  );
}
