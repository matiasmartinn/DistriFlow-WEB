import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as jsxRuntime from 'react/jsx-runtime';

// Run the actual modules with controlled HTTP/session/browser dependencies.
let user = { userId: 'user-a', distributorId: 'tenant-a' };
let token = 'current-token';
let clears = 0;
const store = { getState: () => ({
  user, accessToken: token,
  clearSession: () => { clears++; token = null; },
}) };
const storage = new Map();
let sequence = 0;
const dependencies = {
  'store/auth-store': { useAuthStore: store },
  './query-client': { queryClient: { clear: () => {} } },
};
function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8')
    .replace('import.meta.env.VITE_API_BASE_URL', 'undefined');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require: (name) => {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
      return dependencies[name];
    },
    crypto: { randomUUID: () => `key-${++sequence}` },
    sessionStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  return exports;
}

const { idempotentRequest } = load('../src/app/api/idempotency.ts');
const keys = [];
const fail = (error) => (config) => {
  keys.push(config.headers['Idempotency-Key']);
  return Promise.reject(error);
};
const succeed = async (config) => {
  keys.push(config.headers['Idempotency-Key']);
  return 'saved';
};
await assert.rejects(idempotentRequest('/stock/a', { amount: 5 }, fail({})));
await assert.rejects(idempotentRequest('/stock/a', { amount: 5 }, fail({ status: 503 })));
assert.equal(keys[0], keys[1], 'Network/server retries must reuse the key');
assert.equal(await idempotentRequest('/stock/a', { amount: 5 }, succeed), 'saved');
assert.equal(keys[1], keys[2]);
await idempotentRequest('/stock/a', { amount: 5 }, succeed);
assert.notEqual(keys[2], keys[3], 'A new completed operation needs a new key');
await assert.rejects(idempotentRequest('/stock/a', { amount: 5 }, fail({ status: 400 })));
await idempotentRequest('/stock/a', { amount: 5 }, succeed);
assert.notEqual(keys[4], keys[5], 'Definitive rejection releases the key');
await assert.rejects(idempotentRequest('/stock/a', { amount: 5 }, fail({})));
user = { userId: 'user-b', distributorId: 'tenant-b' };
await idempotentRequest('/stock/a', { amount: 5 }, succeed);
assert.notEqual(keys[6], keys[7], 'Keys must be scoped to the current user and tenant');
await assert.rejects(idempotentRequest('/stock/a', { amount: 5 }, fail({})));
await idempotentRequest('/stock/a', { amount: 6 }, succeed);
assert.notEqual(keys[8], keys[9], 'Changed payloads need a different key');
await assert.rejects(idempotentRequest('/stock/a', { amount: 5 }, fail({ status: 409, code: 'idempotency.key_conflict' })));
await idempotentRequest('/stock/a', { amount: 5 }, succeed);
assert.equal(keys[8], keys[10]);
assert.equal(keys[10], keys[11], 'An idempotency conflict must not release an uncertain operation');

let responseError;
let meCalls = 0;
const client = {
  interceptors: {
    request: { use: () => {} },
    response: { use: (_success, error) => { responseError = error; } },
  },
  get: async () => { meCalls++; return {}; },
};
dependencies.axios = { __esModule: true, default: { create: () => client } };
load('../src/app/api/api-client.ts');
const httpError = (status, url, bearer = 'current-token') => ({
  response: { status, data: {} },
  config: { url, headers: { Authorization: `Bearer ${bearer}` } },
});
await assert.rejects(responseError(httpError(403, '/Users')));
assert.equal(meCalls, 1);
assert.equal(clears, 0, 'An ordinary forbidden operation must keep a valid session');
await assert.rejects(responseError(httpError(401, '/Orders', 'old-token')));
assert.equal(clears, 0, 'An old response must not clear a new session');
await assert.rejects(responseError(httpError(403, '/Auth/me')));
assert.equal(clears, 1, 'A revoked current session must be cleared');
token = 'current-token';
client.get = () => responseError(httpError(403, '/Auth/me'));
await assert.rejects(responseError(httpError(403, '/Orders')));
assert.equal(clears, 2, 'A failed session probe must clear a revoked session');
const { getProblemMessage } = load('../src/app/api/problem-details.ts');
assert.match(getProblemMessage({ code: 'stock.change_conflict' }), /Cerrá/);
assert.equal(getProblemMessage({ detail: 'Stock insuficiente' }), 'Stock insuficiente');
await assert.rejects(responseError(httpError(403, '/Users')), (error) => error.title === 'Acceso denegado');
await assert.rejects(responseError(httpError(500, '/Orders')), (error) => error.title === 'Servicio no disponible');
await assert.rejects(responseError({ code: 'ECONNABORTED' }), (error) => error.title === 'Tiempo de espera agotado');

let effect;
let closed = 0;
let shown = 0;
let dismissed = 0;
const dialog = { showModal: () => shown++, close: () => closed++ };
dependencies.react = {
  useRef: () => ({ current: dialog }),
  useId: () => `dialog-id-${++sequence}`,
  useEffect: (callback) => { effect = callback; },
};
dependencies['react/jsx-runtime'] = jsxRuntime;
const { Modal } = load('../src/shared/components/modal.tsx');
const modal = Modal({ title: 'Test', description: 'Description', onClose: () => dismissed++ });
assert.equal(modal.type, 'dialog');
assert.ok(modal.props['aria-labelledby']);
assert.notEqual(modal.props['aria-labelledby'], modal.props['aria-describedby']);
const cleanup = effect();
assert.equal(shown, 1);
let prevented = false;
modal.props.onCancel({ preventDefault: () => { prevented = true; } });
assert.equal(prevented, true);
assert.equal(dismissed, 1);
cleanup();
assert.equal(closed, 1);
console.log('Stage 1 checks passed: idempotency, sessions, conflict/error messages and dialog lifecycle.');
