import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const { state, dispatch } = useStore();
  const categories = ['All', ...new Set(state.products.map(product => product.category))];
  const filtered = useMemo(() => state.products.filter(product =>
    (state.category === 'All' || product.category === state.category) &&
    product.name.toLowerCase().includes(state.search.toLowerCase())
  ), [state.products, state.category, state.search]);

  return (
    <>
      <section className="hero">
        <div><span className="eyebrow">WELCOME TO SHOPEASE</span><h1>Find your next<br /><span>favorite thing.</span></h1><p>Simple shopping, trusted products, delivered to your door.</p></div>
        <div className="hero-art"><div className="hero-circle">S</div><span className="floating-tag">Shop smart ✦</span></div>
      </section>
      <section className="section-heading"><div><span className="eyebrow">OUR COLLECTION</span><h2>Explore products</h2></div><span className="muted">{filtered.length} products</span></section>
      <div className="toolbar">
        <input type="search" placeholder="Search products..." value={state.search} onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })} />
        <div className="category-list">
          {categories.map(category => <button key={category} className={`chip ${state.category === category ? 'selected' : ''}`} onClick={() => dispatch({ type: 'SET_CATEGORY', payload: category })}>{category}</button>)}
        </div>
      </div>
      <div className="product-grid">
        {filtered.map(product => <ProductCard key={product.id} product={product} />)}
        {!filtered.length && <div className="empty-state">No products match your search.</div>}
      </div>
    </>
  );
}
