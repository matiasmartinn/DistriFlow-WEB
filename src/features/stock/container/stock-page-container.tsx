import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { ProductWithStockDto } from 'shared/models/api-models';
import { useAuthStore } from 'store/auth-store';

import { useManageStock, useStock } from '../hooks/use-stock';

export function StockPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const stock = useStock();
  const manageStock = useManageStock();
  const [selectedProduct, setSelectedProduct] = useState<ProductWithStockDto | null>(null);
  const [operation, setOperation] = useState<'increase' | 'adjust'>('increase');
  const [amount, setAmount] = useState('');

  const columns: DataTableColumn<ProductWithStockDto>[] = [
    { header: 'Producto', render: (product) => <strong>{product.name}</strong> },
    { header: 'SKU', render: (product) => product.sku || 'Sin código' },
    { header: 'Disponible', render: (product) => `${product.available} ${product.saleUnit}` },
    {
      header: 'Estado',
      render: (product) => <StatusBadge status={product.available === 0 ? 'EmptyStock' : 'Available'} />,
    },
    ...(isAdministrator
      ? [
          {
            header: 'Acciones',
            render: (product: ProductWithStockDto) => (
              <button className="button button-secondary button-small" type="button" onClick={() => setSelectedProduct(product)}>
                Gestionar
              </button>
            ),
          },
        ]
      : []),
  ];

  const handleSubmit = () => {
    if (!selectedProduct || !amount || Number(amount) < 0) {
      return;
    }

    manageStock.mutate(
      { productId: selectedProduct.id, amount: Number(amount), operation },
      {
        onSuccess: () => {
          setSelectedProduct(null);
          setAmount('');
        },
      },
    );
  };

  return (
    <>
      <PageCard title="Existencias actuales" description={isAdministrator ? 'Ingresá mercadería o ajustá la cantidad real.' : 'Vista de solo lectura.'}>
        <QueryState
          error={stock.error}
          isEmpty={!stock.data?.items.length}
          isLoading={stock.isLoading}
          emptyTitle="No hay stock para mostrar"
          emptyDescription="Las existencias aparecerán cuando haya productos en el catálogo."
        >
          <DataTable columns={columns} data={stock.data?.items ?? []} getRowKey={(item) => item.id} />
        </QueryState>
      </PageCard>
      {selectedProduct ? (
        <Modal
          title={`Gestionar stock · ${selectedProduct.name}`}
          description={`Stock actual: ${selectedProduct.available} ${selectedProduct.saleUnit}`}
          onClose={() => setSelectedProduct(null)}
        >
          <div className="form-stack">
            <label className="field">
              <span>Operación</span>
              <select value={operation} onChange={(event) => setOperation(event.target.value as 'increase' | 'adjust')}>
                <option value="increase">Ingreso</option>
                <option value="adjust">Ajuste</option>
              </select>
            </label>
            <label className="field">
              <span>{operation === 'increase' ? 'Cantidad a ingresar' : 'Nueva cantidad disponible'}</span>
              <input min="0" step="0.01" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} />
            </label>
            {manageStock.error ? <div className="form-error">{getProblemMessage(manageStock.error)}</div> : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={() => setSelectedProduct(null)}>
                Cancelar
              </button>
              <button className="button button-primary" disabled={manageStock.isPending} type="button" onClick={handleSubmit}>
                {manageStock.isPending ? 'Guardando...' : 'Guardar stock'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
