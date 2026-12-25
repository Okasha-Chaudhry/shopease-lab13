// Run against a DISPOSABLE test database, not a store with real data.
import assert from 'node:assert/strict';

const base = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const userId = 900000 + Math.floor(Math.random() * 99999);

async function request(method, path, { body, admin = false, status = 200 } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(admin ? { 'x-role': 'admin' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10000),
  });
  const text = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${text}`);
  console.log(`PASS ${method} ${path}: ${status}`);
  if (!text) return null;
  if ((response.headers.get('content-type') || '').includes('application/json')) {
    return JSON.parse(text);
  }
  return text;
}

const page = await request('GET', '/');
assert.match(page, /ShopEase/i);
const asset = page.match(/<script[^>]+src="([^"]+\.js)"/);
assert.ok(asset, 'React build referenced by HTML');
await request('GET', asset[1]);

const products = await request('GET', '/api/products');
assert.ok(Array.isArray(products));

const product = {
  name: 'CI test product',
  category: 'Test',
  description: 'Created by the automated integration test',
  price: 1000,
};
await request('POST', '/api/products', { body: product, status: 403 });
await request('POST', '/api/products', { body: { ...product, price: -1 }, admin: true, status: 400 });
const created = await request('POST', '/api/products', { body: product, admin: true, status: 201 });
assert.ok(Number.isInteger(created.id));
const id = created.id;
const listed = await request('GET', '/api/products');
assert.ok(listed.some(item => item.id === id && item.name === product.name));
const updated = await request('PATCH', `/api/products/${id}`, { body: { price: 1200 }, admin: true });
assert.equal(updated.price, 1200);

await request('POST', '/api/reviews', {
  body: { productId: id, userName: 'CI Tester', rating: 5, text: 'Automated test review' },
  status: 201,
});
const reviews = await request('GET', `/api/products/${id}/reviews`);
assert.ok(reviews.some(review => review.rating === 5));

const cart = await request('POST', `/api/cart/${userId}/items`, {
  body: { productId: id, qty: 2 },
  status: 201,
});
assert.equal(cart.itemCount, 2);
assert.equal(cart.total, 2650);

const order = await request('POST', '/api/orders', {
  body: {
    userId,
    fullName: 'CI Test User',
    phone: '03000000000',
    address: 'Demo street address',
    city: 'Islamabad',
    zip: '44000',
    paymentMethod: 'Cash on Delivery',
  },
  status: 201,
});
assert.equal(order.total, 2650);
const orders = await request('GET', `/api/orders?userId=${userId}`);
assert.ok(orders.some(item => item.id === order.id));
const emptyCart = await request('GET', `/api/cart/${userId}`);
assert.equal(emptyCart.itemCount, 0);

await request('DELETE', `/api/orders/${order.id}`, { status: 204 });
await request('DELETE', `/api/products/${id}`, { admin: true, status: 204 });
console.log('All ShopEase integration checks passed.');
