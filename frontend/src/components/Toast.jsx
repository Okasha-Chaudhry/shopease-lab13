import React from 'react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { state } = useStore();
  if (!state.toast) return null;
  return <div className={`toast ${state.toast.success ? 'success' : 'error'}`}>{state.toast.message}</div>;
}
