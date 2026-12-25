// ---------------------------------------------------------------------------
// api.js  -  the ONE place where the React frontend talks to the NestJS backend.
//
// Every function below uses fetch() and returns the parsed JSON.
// If the backend answers with an error (400, 403, 404 ...) we throw an Error
// whose message is the text NestJS sent back, so the UI can show it in a toast.
//
// API_BASE:
//   - ''  (empty)  -> same origin. Works when Nest serves the built React app
//                     (port 3000) AND in `npm run dev:react` (Vite proxies /api).
//   - 'http://localhost:3000' -> set VITE_API_URL if frontend is hosted separately.
// ---------------------------------------------------------------------------
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        'x-role': 'admin', // the backend AdminGuard checks this header for product writes
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    // fetch only rejects when the server cannot be reached at all
    throw new Error('Cannot reach the server. Is the NestJS backend running?');
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    throw new Error(msg || `Request failed (${response.status})`);
  }
  return data;
}

// ---- Products  (backend: src/products/products.controller.ts) -------------
export const productsApi = {
  list: () => request('GET', '/products'),
  create: (product) => request('POST', '/products', product),
  update: (id, changes) => request('PATCH', `/products/${id}`, changes),
  remove: (id) => request('DELETE', `/products/${id}`),
};

// ---- Cart  (backend: src/cart/cart.controller.ts) -------------------------
export const cartApi = {
  get: (userId) => request('GET', `/cart/${userId}`),
  addItem: (userId, productId, qty = 1) => request('POST', `/cart/${userId}/items`, { productId, qty }),
  setQty: (userId, productId, qty) => request('PUT', `/cart/${userId}/items/${productId}`, { qty }),
  removeItem: (userId, productId) => request('DELETE', `/cart/${userId}/items/${productId}`),
};

// ---- Orders  (backend: src/orders/orders.controller.ts) -------------------
export const ordersApi = {
  list: (userId) => request('GET', `/orders?userId=${userId}`),
  checkout: (details) => request('POST', '/orders', details),
  cancel: (id) => request('DELETE', `/orders/${id}`),
};

// ---- Reviews  (backend: src/reviews/reviews.controller.ts) ----------------
export const reviewsApi = {
  forProduct: (productId) => request('GET', `/products/${productId}/reviews`),
  create: (review) => request('POST', '/reviews', review),
};
