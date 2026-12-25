import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { cartApi, ordersApi } from '../services/api';

const money = n => 'Rs ' + Number(n).toLocaleString('en-PK');

export default function CartPage() {
  const { state, notify, loadCart, navigate } = useStore();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', address: '', city: 'Islamabad', zip: '', paymentMethod: 'Cash on Delivery' });
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));

  async function setQuantity(productId, qty) {
    try {
      await cartApi.setQty(state.userId, productId, Math.min(10, Math.max(0, Number(qty) || 0)));
      await loadCart();
    } catch (error) { notify(error.message, false); }
  }

  async function remove(productId) {
    try {
      await cartApi.removeItem(state.userId, productId);
      await loadCart();
      notify('Item removed');
    } catch (error) { notify(error.message, false); }
  }

  async function checkout(e) {
    e.preventDefault();
    try {
      setBusy(true);
      const order = await ordersApi.checkout({ ...form, userId: state.userId });
      notify(`Order #${order.id} placed. Total ${money(order.total)}`);
      await navigate('orders');
    } catch (error) { notify(error.message, false); }
    finally { setBusy(false); }
  }

  if (!state.cart.items?.length) return <section className="panel empty-cart"><div className="empty-icon">🛍</div><h2>Your cart is empty</h2><p className="muted">Add a few products and they will appear here.</p><button className="button primary" onClick={() => navigate('shop')}>Continue shopping</button></section>;

  return (
    <>
      <section className="section-heading"><div><span className="eyebrow">YOUR BAG</span><h2>Shopping cart</h2></div><span className="muted">{state.cart.itemCount} items</span></section>
      <section className="panel">
        <div className="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead>
          <tbody>{state.cart.items.map(item => <tr key={item.productId}>
            <td><b>{item.name}</b></td><td>{money(item.price)}</td>
            <td><input className="qty-input" type="number" min="0" max="10" value={item.qty} onChange={e => setQuantity(item.productId, e.target.value)} /></td>
            <td><b>{money(item.lineTotal)}</b></td><td><button className="text-button danger" onClick={() => remove(item.productId)}>Remove</button></td>
          </tr>)}</tbody></table></div>
        <div className="totals"><div><span>Subtotal</span><b>{money(state.cart.subtotal)}</b></div><div><span>Shipping</span><b>{state.cart.shipping ? money(state.cart.shipping) : 'Free'}</b></div><div className="grand-total"><span>Total</span><strong>{money(state.cart.total)}</strong></div></div>
      </section>
      <section className="panel">
        <div className="section-heading compact"><div><span className="eyebrow">ALMOST THERE</span><h2>Checkout details</h2></div></div>
        <form className="form-grid" onSubmit={checkout}>
          <label>Full name<input required minLength="3" value={form.fullName} onChange={e => update('fullName', e.target.value)} /></label>
          <label>Phone<input required placeholder="03XX-XXXXXXX" value={form.phone} onChange={e => update('phone', e.target.value)} /></label>
          <label className="wide">Address<textarea required minLength="8" rows="2" value={form.address} onChange={e => update('address', e.target.value)} /></label>
          <label>City<select value={form.city} onChange={e => update('city', e.target.value)}>{['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 'Other'].map(city => <option key={city}>{city}</option>)}</select></label>
          <label>Postal code<input required pattern="[0-9]{5}" placeholder="44000" value={form.zip} onChange={e => update('zip', e.target.value)} /></label>
          <label>Payment<select value={form.paymentMethod} onChange={e => update('paymentMethod', e.target.value)}><option>Cash on Delivery</option><option>Card</option></select></label>
          <div className="wide"><button className="button primary" disabled={busy}>{busy ? 'Placing order...' : 'Place order'}</button></div>
        </form>
      </section>
    </>
  );
}
