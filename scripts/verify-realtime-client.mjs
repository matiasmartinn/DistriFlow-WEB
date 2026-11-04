import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const timers = new Map();
let nextTimer = 0;
const schedule = (callback) => { timers.set(++nextTimer, callback); return nextTimer; };
const clear = id => timers.delete(id);
function flushTimers() {
  const callbacks = [...timers.values()];
  timers.clear();
  callbacks.forEach(callback => callback());
}
const dependencies = {};
function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: name => {
    assert.ok(name in dependencies, `Unexpected dependency ${name}`);
    return dependencies[name];
  }, setTimeout: schedule, clearTimeout: clear });
  return exports;
}
dependencies['./query-keys'] = { ordersQueryKeys: { detail: id => ['orders', 'detail', id] } };
const orders = load('../src/features/orders/hooks/subscribe-order-updates.ts');
const stock = load('../src/features/stock/hooks/subscribe-stock-updates.ts');
const invalidations = [];
const queryClient = { invalidateQueries: ({ queryKey }) => { invalidations.push([...queryKey]); return Promise.resolve(); } };
let current;
let failOnStart = false;
class FakeConnection {
  handlers = new Map();
  starts = 0;
  stops = 0;
  fail = false;
  on(name, handler) { this.handlers.set(name, handler); }
  off(name) { this.handlers.delete(name); }
  onreconnected(callback) { this.reconnected = callback; }
  onclose(callback) { this.closed = callback; }
  async start() { this.starts++; if (this.fail) throw Error('Offline'); }
  async stop() { this.stops++; this.closed(); }
}
class Builder {
  withUrl(url, options) { this.url = url; this.options = options; return this; }
  configureLogging() { return this; }
  withAutomaticReconnect() { return this; }
  build() { current = new FakeConnection(); current.fail = failOnStart; return current; }
}
let validations = 0;
dependencies['@microsoft/signalr'] = { HubConnectionBuilder: Builder, LogLevel: { None: 6 } };
dependencies['app/api'] = { apiClient: { defaults: { baseURL: '/api/' }, get: async () => { validations++; } } };
dependencies['features/orders/hooks/subscribe-order-updates'] = orders;
dependencies['features/stock/hooks/subscribe-stock-updates'] = stock;
const { startOperationalRealtime } = load('../src/app/realtime/realtime-client.ts');
const stop = startOperationalRealtime(queryClient, 'session-a');
await new Promise(setImmediate);
assert.equal(validations, 1);
invalidations.length = 0;
for (const id of ['a', 'a', 'b']) current.handlers.get('OrderChanged')({ orderId: id });
current.handlers.get('StockChanged')({ productIds: ['p'] });
current.handlers.get('StockChanged')({ productIds: ['p'] });
assert.equal(invalidations.length, 0, 'Bursts should be batched');
flushTimers();
assert.deepEqual(invalidations, [ ['orders', 'list'], ['orders', 'dashboard'], ['orders', 'detail', 'a'],
  ['orders', 'detail', 'b'], ['stock'], ['products'] ]);
invalidations.length = 0;
current.reconnected();
assert.equal(validations, 2);
assert.deepEqual(invalidations, [['orders'], ['stock'], ['products']]);
current.handlers.get('OrderChanged')({ orderId: 'pending' });
stop();
assert.equal(current.handlers.size, 0);
assert.equal(timers.size, 0, 'Logout must discard pending invalidations and retries');
assert.equal(current.stops, 1);

// Retry initial failures, then discard retries when the session is removed.
failOnStart = true;
const stopOffline = startOperationalRealtime(queryClient, 'session-b');
await new Promise(setImmediate);
assert.equal(timers.size, 1, 'Initial start failure must schedule a retry');
current.closed();
assert.equal(timers.size, 1, 'Close and start failures must share one retry');
flushTimers();
await new Promise(setImmediate);
assert.ok(timers.size > 0);
const starts = current.starts;
stopOffline();
flushTimers();
assert.equal(current.starts, starts);
console.log('Realtime client checks passed: batched invalidations, reconnect resync, retry and session cleanup.');
