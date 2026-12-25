import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { cartApi, ordersApi, productsApi } from '../services/api';

const StoreContext = createContext(null);

const initialState = {
  view: 'shop',
  userId: 1,
  products: [],
  cart: { items: [], itemCount: 0, subtotal: 0, shipping: 0, total: 0 },
  orders: [],
  category: 'All',
  search: '',
  loading: false,
  toast: null
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_VIEW': return { ...state, view: action.payload };
    case 'SET_USER': return { ...state, userId: action.payload };
    case 'SET_PRODUCTS': return { ...state, products: action.payload };
    case 'SET_CART': return { ...state, cart: action.payload };
    case 'SET_ORDERS': return { ...state, orders: action.payload };
    case 'SET_CATEGORY': return { ...state, category: action.payload };
    case 'SET_SEARCH': return { ...state, search: action.payload };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SHOW_TOAST': return { ...state, toast: action.payload };
    case 'CLEAR_TOAST': return { ...state, toast: null };
    default: return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const toastTimer = useRef(null);

  function notify(message, success = true) {
    dispatch({ type: 'SHOW_TOAST', payload: { message, success } });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 3000);
  }

  async function loadProducts() {
    const products = await productsApi.list();
    dispatch({ type: 'SET_PRODUCTS', payload: products });
    return products;
  }

  async function loadCart() {
    const cart = await cartApi.get(state.userId);
    dispatch({ type: 'SET_CART', payload: cart });
    return cart;
  }

  async function loadOrders() {
    const orders = await ordersApi.list(state.userId);
    dispatch({ type: 'SET_ORDERS', payload: [...orders].reverse() });
    return orders;
  }

  async function navigate(view) {
    dispatch({ type: 'SET_VIEW', payload: view });
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      if (view === 'shop' || view === 'manage') await loadProducts();
      if (view === 'cart') await loadCart();
      if (view === 'orders') await loadOrders();
    } catch (error) {
      notify(error.message, false);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }

  // On first load: fetch the product list from the backend
  useEffect(() => {
    loadProducts().catch(error => notify(error.message, false));
  }, []);

  // Fetch the cart on first load and again whenever the customer ID changes
  useEffect(() => {
    loadCart().catch(() => {});
  }, [state.userId]);

  const value = {
    state, dispatch, notify, navigate, loadProducts, loadCart, loadOrders
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider');
  return context;
}
