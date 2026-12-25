import React from 'react';
import { useStore } from '../context/StoreContext';

const links = [
  ['shop', 'Shop'],
  ['cart', 'Cart'],
  ['orders', 'Orders'],
  ['manage', 'Manage products']
];

export default function Header() {
  const { state, dispatch, navigate } = useStore();
  return (
    <header className="topbar">
      <a className="brand" href="#" onClick={e => { e.preventDefault(); navigate('shop'); }}>
        Shop<span>Ease</span>
      </a>
      <nav>
        {links.map(([key, label]) => (
          <button key={key} className={`nav-link ${state.view === key ? 'active' : ''}`} onClick={() => navigate(key)}>
            {label}
            {key === 'cart' && state.cart.itemCount > 0 && <span className="badge">{state.cart.itemCount}</span>}
          </button>
        ))}
      </nav>
      <label className="customer-id">Customer ID
        <input type="number" min="1" value={state.userId} onChange={e => dispatch({ type: 'SET_USER', payload: Math.max(1, Number(e.target.value) || 1) })} />
      </label>
    </header>
  );
}
