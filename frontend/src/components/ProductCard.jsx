import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import Reviews from './Reviews';
import { cartApi } from '../services/api';

const money = n => 'Rs ' + Number(n).toLocaleString('en-PK');
const stars = rating => '★'.repeat(Math.round(rating || 0)) + '☆'.repeat(5 - Math.round(rating || 0));

export default function ProductCard({ product }) {
  const { state, notify, loadCart } = useStore();
  const [showReviews, setShowReviews] = useState(false);
  const [adding, setAdding] = useState(false);

  async function addToCart() {
    try {
      setAdding(true);
      await cartApi.addItem(state.userId, product.id);
      await loadCart();
      notify('Product added to cart');
    } catch (error) {
      notify(error.message, false);
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="product-card">
      <div className="category">{product.category}</div>
      <h3>{product.name}</h3>
      <div className="stars">{stars(product.rating)} <span>{product.rating}</span></div>
      <p className="description">{product.description}</p>
      <div className="product-footer">
        <strong>{money(product.price)}</strong>
        <div className="button-group">
          <button className="button secondary small" onClick={() => setShowReviews(v => !v)}>Reviews</button>
          <button className="button primary small" onClick={addToCart} disabled={adding}>{adding ? 'Adding...' : 'Add'}</button>
        </div>
      </div>
      {showReviews && <Reviews productId={product.id} />}
    </article>
  );
}
