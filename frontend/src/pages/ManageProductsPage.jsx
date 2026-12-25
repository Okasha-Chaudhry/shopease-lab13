import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { productsApi } from '../services/api';

const money = n => 'Rs ' + Number(n).toLocaleString('en-PK');

export default function ManageProductsPage() {
  const { state, notify, loadProducts } = useStore();
  const [form, setForm] = useState({ name: '', category: '', price: '', description: '' });
  const [busy, setBusy] = useState(false);

  async function addProduct(e) {
    e.preventDefault();
    try {
      setBusy(true);
      await productsApi.create({ ...form, price: Number(form.price) });
      setForm({ name: '', category: '', price: '', description: '' });
      await loadProducts();
      notify('Product added successfully');
    } catch (error) { notify(error.message, false); }
    finally { setBusy(false); }
  }

  async function updatePrice(product, price) {
    try {
      await productsApi.update(product.id, { price: Number(price) });
      await loadProducts();
      notify('Price updated');
    } catch (error) { notify(error.message, false); }
  }

  async function deleteProduct(id) {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productsApi.remove(id);
      await loadProducts();
      notify('Product deleted');
    } catch (error) { notify(error.message, false); }
  }

  return (
    <>
      <section className="section-heading"><div><span className="eyebrow">STORE ADMINISTRATION</span><h2>Manage products</h2></div></section>
      <section className="panel">
        <h3>Add a new product</h3>
        <form className="form-grid" onSubmit={addProduct}>
          <label>Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Category<input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
          <label>Price (Rs)<input type="number" min="1" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
          <label>Description<input required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
          <div className="wide"><button className="button primary" disabled={busy}>{busy ? 'Saving...' : 'Add product'}</button></div>
        </form>
      </section>
      <section className="panel">
        <div className="section-heading compact"><h3>All products <span className="muted">({state.products.length})</span></h3></div>
        <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Action</th></tr></thead>
          <tbody>{state.products.map(product => <tr key={product.id}><td>{product.id}</td><td><b>{product.name}</b></td><td>{product.category}</td><td><input className="price-input" type="number" min="1" defaultValue={product.price} onBlur={e => Number(e.target.value) !== Number(product.price) && updatePrice(product, e.target.value)} /></td><td><button className="text-button danger" onClick={() => deleteProduct(product.id)}>Delete</button></td></tr>)}</tbody>
        </table></div>
      </section>
    </>
  );
}
