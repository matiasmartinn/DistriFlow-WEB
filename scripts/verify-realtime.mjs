import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

// Integration check against an explicitly started local development API/database.
const base = process.env.REALTIME_API_URL ?? 'http://localhost:5117/api';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw Error('Local API required');
const run = `realtime-${Date.now()}`;
const password = `Test-${run}-Only!`;
const connections = [];
async function request(method, path, body, token, expected = [200, 201, 204], key = randomUUID()) {
  const response = await fetch(base + path, {
    method, signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key,
      ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  assert.ok(expected.includes(response.status), `${method} ${path}: ${response.status} ${data?.detail ?? ''}`);
  return data;
}
const post = (path, body, token, key) => request('POST', path, body, token, undefined, key);
const login = async (email) => (await post('/Auth/login', { email, password })).accessToken;
async function tenant(suffix) {
  const email = `${run}-${suffix}@example.test`;
  await post('/Distributors', { distributor: { name: `${run}-${suffix}`, email, phone: '1123456789' },
    administrator: { name: 'Realtime Administrator', email, password } });
  return login(email);
}
async function connect(token) {
  const connection = new HubConnectionBuilder().withUrl(`${base}/hubs/operations`, {
    accessTokenFactory: () => token,
  }).configureLogging(LogLevel.None).build();
  const events = [];
  connection.on('OrderChanged', data => events.push({ type: 'order', ...data }));
  connection.on('StockChanged', data => events.push({ type: 'stock', ...data }));
  await connection.start();
  connections.push(connection);
  return { connection, events };
}
async function waitFor(test) {
  for (let i = 0; i < 100; i++) {
    if (test()) return;
    await delay(50);
  }
  assert.fail('Timed out waiting for SignalR update');
}

try {
  const adminToken = await tenant('a');
  const otherToken = await tenant('b');
  const repEmail = `${run}-rep@example.test`;
  const rep = await post('/Users', { name: 'Realtime Rep', email: repEmail, password, role: 'SalesRep' }, adminToken);
  const repToken = await login(repEmail);
  const peerEmail = `${run}-peer@example.test`;
  await post('/Users', { name: 'Other Rep', email: peerEmail, password, role: 'SalesRep' }, adminToken);
  const peerToken = await login(peerEmail);
  const admin = await connect(adminToken);
  const sales = await connect(repToken);
  const secondSession = await connect(repToken);
  const peer = await connect(peerToken);
  const outsider = await connect(otherToken);
  await request('POST', '/hubs/operations/negotiate?negotiateVersion=1', undefined, undefined, [401]);

  const product = await post('/Products', { name: run, sku: run, saleUnit: 'unidad', basePrice: 100 }, adminToken);
  const customer = await post('/Customers', { name: run, email: `${run}-customer@example.test`, phone: '1123456789', taxCondition: 'FinalConsumer' }, adminToken);
  const entryKey = randomUUID();
  await post(`/Stocks/by-product/${product.id}/increase`, { amount: 10 }, adminToken, entryKey);
  await waitFor(() => sales.events.some(e => e.type === 'stock' && e.productIds.includes(product.id)));
  assert.ok(peer.events.some(e => e.type === 'stock'));
  const stockCount = sales.events.filter(e => e.type === 'stock').length;
  await post(`/Stocks/by-product/${product.id}/increase`, { amount: 10 }, adminToken, entryKey);
  await delay(200);
  assert.equal(sales.events.filter(e => e.type === 'stock').length, stockCount, 'Idempotent replay must not republish');

  let order = await post('/Orders', { customerId: customer.id }, repToken);
  await waitFor(() => admin.events.some(e => e.orderId === order.id));
  order = await post(`/Orders/${order.id}/lines`, { productId: product.id, amount: 2, rowVersion: order.rowVersion }, repToken);
  const staleVersion = order.rowVersion;
  const confirmed = await request('PATCH', `/Orders/${order.id}/confirm`, { rowVersion: order.rowVersion }, adminToken);
  await waitFor(() => secondSession.events.some(e => e.orderId === order.id && e.status === 'Confirmed'));
  assert.ok(secondSession.events.some(e => e.rowVersion === confirmed.rowVersion));
  await request('PUT', `/Orders/${order.id}/lines/${product.id}`, { amount: 3, rowVersion: staleVersion }, repToken, [409]);
  await request('PATCH', `/Orders/${order.id}/cancel`, { rowVersion: confirmed.rowVersion, cancellationReason: 'Realtime test' }, adminToken);
  await waitFor(() => sales.events.some(e => e.orderId === order.id && e.status === 'Cancelled'));
  const balance = await request('GET', `/Stocks/by-product/${product.id}`, undefined, adminToken);
  assert.equal(balance.available, 10, 'Cancellation restores stock');
  assert.equal(peer.events.filter(e => e.type === 'order').length, 0, 'Other reps must not receive order IDs');
  assert.equal(outsider.events.length, 0, 'No events may cross tenants');

  // Existing connections with revoked access must not keep receiving updates.
  await request('PATCH', `/Users/${rep.id}/deactivate`, { reason: 'Realtime test' }, adminToken);
  await delay(100);
  const previousCount = sales.events.length;
  await post(`/Stocks/by-product/${product.id}/increase`, { amount: 1 }, adminToken);
  await delay(300);
  assert.equal(sales.events.length, previousCount);
  await waitFor(() => sales.connection.state === 'Disconnected');
  await assert.rejects(() => connect(repToken));
  console.log('Realtime integration passed: authentication, tenant/owner isolation, multiple sessions, stock, lifecycle, versions, replay and revocation.');
} finally {
  await Promise.all(connections.map(connection => connection.stop()));
}
