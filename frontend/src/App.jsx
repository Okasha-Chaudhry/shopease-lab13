import React from 'react';
import { useStore } from './context/StoreContext';
import Header from './components/Header';
import Toast from './components/Toast';
import ShopPage from './pages/ShopPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import ManageProductsPage from './pages/ManageProductsPage';

export default function App() {
  const { state } = useStore();
  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        {state.loading && <div className="loading-bar">Loading store...</div>}
        {state.view === 'shop' && <ShopPage />}
        {state.view === 'cart' && <CartPage />}
        {state.view === 'orders' && <OrdersPage />}
        {state.view === 'manage' && <ManageProductsPage />}
        <footer>© 2026 ShopEase · A React + NestJS student project</footer>
      </main>
      <Toast />
    </div>
  );
}
