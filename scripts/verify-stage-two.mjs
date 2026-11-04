import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as jsxRuntime from 'react/jsx-runtime';

const requests = [];
const records = Array.from({ length: 125 }, (_, index) => ({
  id: `item-${index + 1}`, name: `Producto ${index + 1}`, sku: `SKU-${index + 1}`,
  status: 'Active', available: 10, saleUnit: 'unidad', basePrice: 5,
}));
const dependencies = {
  'react/jsx-runtime': jsxRuntime,
  'app/api': { apiClient: { get: async (url, { params }) => {
    requests.push({ url, ...params });
    const filtered = records.filter((item) => !params.searchText || item.sku === params.searchText);
    return { data: {
      items: filtered.slice((params.page - 1) * params.pageSize, params.page * params.pageSize),
      page: params.page, pageSize: params.pageSize,
      totalCount: filtered.length, totalPages: Math.ceil(filtered.length / params.pageSize),
    } };
  } }, getProblemMessage: () => 'error' },
  'app/api/idempotency': { idempotentRequest: () => { throw Error('Unexpected mutation'); } },
};
function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: (name) => {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  } });
  return exports;
}
const { productsService } = load('../src/features/products/services/products.service.ts');
const { usersService } = load('../src/features/users/services/users.service.ts');
const { ordersService } = load('../src/features/orders/services/orders.service.ts');
const { stockService } = load('../src/features/stock/services/stock.service.ts');
await ordersService.getPaged({ dateFrom: '2026-11-04', dateTo: '2026-11-04', dateField: 'Confirmed', status: 'Confirmed' });
assert.equal(requests.at(-1).localDateFrom, '2026-11-04', 'Dates must reach the API without using the browser timezone');
assert.equal(requests.at(-1).localDateTo, '2026-11-04');
assert.equal(requests.at(-1).dateField, 'Confirmed', 'Confirmation cards must filter by confirmation date');
assert.equal(requests.at(-1).dateFrom, undefined);
for (const fetchPage of [productsService.getWithStock, usersService.getPaged, ordersService.getPaged, stockService.getAll]) {
  const page = await fetchPage({ page: 7, pageSize: 20 });
  assert.equal(page.items.length, 5);
  assert.equal(page.items.at(-1).id, 'item-125', 'Records beyond the first 100 must be accessible');
}
const searched = await productsService.getWithStock({ searchText: 'SKU-125', status: 'Active' });
assert.equal(searched.items[0].id, 'item-125');
assert.equal(requests.at(-1).status, 'Active');
assert.equal(requests.at(-1).page, 1);
assert.equal((await usersService.getCatalog()).length, 125, 'The responsible-user selector must include every page');

const { Pagination } = load('../src/shared/components/pagination.tsx');
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
let selectedPage;
const props = { page: 1, pageSize: 20, totalCount: 125, totalPages: 7, isLoading: false,
  onPageChange: (page) => { selectedPage = page; }, onPageSizeChange: () => {} };
let buttons = nodes(Pagination(props)).filter((node) => node.type === 'button');
assert.equal(buttons[0].props.disabled, true);
buttons[1].props.onClick();
assert.equal(selectedPage, 2);
buttons = nodes(Pagination({ ...props, page: 7 })).filter((node) => node.type === 'button');
assert.equal(buttons[1].props.disabled, true);
buttons = nodes(Pagination({ ...props, page: 7, totalPages: 6 })).filter((node) => node.type === 'button');
assert.equal(buttons[0].props.disabled, false, 'An emptied last page must still allow returning');
buttons = nodes(Pagination({ ...props, isLoading: true })).filter((node) => node.type === 'button');
assert.ok(buttons.every((button) => button.props.disabled));

// Exercise selection across page changes without replacing the selected product.
const hookState = [];
let hookIndex = 0;
let productId = '';
let submitted;
dependencies.react = { useState: (initial) => {
  const index = hookIndex++;
  if (!(index in hookState)) hookState[index] = initial;
  return [hookState[index], (value) => { hookState[index] = value; }];
} };
dependencies['@hookform/resolvers/zod'] = { zodResolver: () => {} };
dependencies['react-hook-form'] = {
  useWatch: () => productId,
  useForm: () => ({ control: {}, formState: { errors: {} },
    register: () => ({ name: 'productId', onChange: (event) => { productId = event.target.value; } }),
    handleSubmit: (callback) => () => callback({ productId, amount: 2 }),
  }),
};
dependencies['shared/components/pagination'] = { Pagination };
dependencies['shared/utils/formatters'] = { formatMoney: String };
dependencies['features/stock/hooks/use-stock'] = { useProductStock: () => ({ data: { available: 10 } }) };
const mutation = { mutate: (variables) => { submitted = variables; } };
dependencies['../hooks'] = { useAddOrderLine: () => mutation, useChangeOrderLineQuantity: () => mutation };
dependencies['../schema/order-line.schema'] = { orderLineSchema: {} };
const { OrderLineForm } = load('../src/features/orders/components/order-line-form.tsx');
const formProps = { order: { id: 'order-a', rowVersion: 3, status: 'Draft', lines: [] }, products: [records[124]],
  productsError: null, isProductsLoading: false, productSearch: '', productPage: 7, productPageSize: 20,
  onProductSearch: () => {}, onProductPageChange: () => {}, onProductPageSizeChange: () => {} };
let tree = OrderLineForm(formProps);
nodes(tree).find((node) => node.type === 'select').props.onChange({ target: { value: 'item-125' } });
hookIndex = 0;
tree = OrderLineForm({ ...formProps, products: records.slice(0, 20), productPage: 1 });
assert.ok(nodes(tree).some((node) => node.type === 'option' && node.props.value === 'item-125'));
assert.equal(nodes(tree).find((node) => node.type === 'button' && node.props.type === 'submit').props.disabled, false);
tree.props.onSubmit();
assert.equal(submitted.request.productId, 'item-125');
assert.equal(submitted.request.rowVersion, 3);
// A refetch must not silently adopt the new version for an open form.
hookIndex = 0;
submitted = undefined;
tree = OrderLineForm({ ...formProps, order: { ...formProps.order, rowVersion: 4 } });
assert.equal(nodes(tree).find((node) => node.type === 'button' && node.props.type === 'submit').props.disabled, true);
assert.ok(nodes(tree).some((node) => node.props.role === 'alert'));
tree.props.onSubmit();
assert.equal(submitted, undefined, 'A stale form must never submit using the refreshed rowVersion');
hookIndex = 0;
tree = OrderLineForm({ ...formProps, order: { ...formProps.order, status: 'Cancelled' } });
assert.equal(nodes(tree).find((node) => node.type === 'button' && node.props.type === 'submit').props.disabled, true);
console.log('Stage 2 checks passed: 125 records, server search, complete user selector, pagination and retained product selection.');
