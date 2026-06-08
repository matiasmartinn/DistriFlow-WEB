import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { useProductCatalog } from 'features/products/hooks';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { PageCard } from 'shared/layout';
import type { PriceListDto, ProductPriceDto } from 'shared/models/api-models';

import { PriceListDetail, PriceListForm, ProductPriceForm } from '../components';
import { usePriceList, usePriceLists, useRemoveProductPrice } from '../hooks';

export function PriceListsPageContainer() {
  const priceLists = usePriceLists();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPriceList, setEditingPriceList] = useState<PriceListDto | null>(null);
  const [selectedPriceListId, setSelectedPriceListId] = useState<string | null>(null);
  const [isProductPriceFormOpen, setIsProductPriceFormOpen] = useState(false);
  const [editingProductPrice, setEditingProductPrice] = useState<ProductPriceDto | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ProductPriceDto | null>(null);
  const selectedPriceList = usePriceList(selectedPriceListId);
  const products = useProductCatalog(Boolean(selectedPriceListId));
  const removeProductPrice = useRemoveProductPrice();

  const openCreate = () => {
    setEditingPriceList(null);
    setIsFormOpen(true);
  };

  const openRename = (priceList: PriceListDto) => {
    setEditingPriceList(priceList);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setEditingPriceList(null);
    setIsFormOpen(false);
  };

  const closeDetail = () => {
    setSelectedPriceListId(null);
    setIsProductPriceFormOpen(false);
    setEditingProductPrice(null);
    setRemoveTarget(null);
  };

  const openAddProduct = () => {
    setEditingProductPrice(null);
    setIsProductPriceFormOpen(true);
  };

  const openEditProduct = (productPrice: ProductPriceDto) => {
    setEditingProductPrice(productPrice);
    setIsProductPriceFormOpen(true);
  };

  const closeProductPriceForm = () => {
    setEditingProductPrice(null);
    setIsProductPriceFormOpen(false);
  };

  const openRemoveProduct = (productPrice: ProductPriceDto) => {
    removeProductPrice.reset();
    setRemoveTarget(productPrice);
  };

  const closeRemoveProduct = () => {
    removeProductPrice.reset();
    setRemoveTarget(null);
  };

  const confirmRemoveProduct = () => {
    if (!selectedPriceListId || !removeTarget) {
      return;
    }

    removeProductPrice.mutate(
      { id: selectedPriceListId, productId: removeTarget.productId },
      { onSuccess: closeRemoveProduct },
    );
  };

  const columns: DataTableColumn<PriceListDto>[] = [
    { header: 'Nombre', render: (priceList) => <strong>{priceList.name}</strong> },
    {
      header: 'Productos con precio especial',
      render: (priceList) => priceList.productPrices.length,
    },
    {
      header: 'Acciones',
      render: (priceList) => (
        <div className="row-actions">
          <button
            className="button button-primary button-small"
            type="button"
            onClick={() => setSelectedPriceListId(priceList.id)}
          >
            Administrar precios
          </button>
          <button
            className="button button-secondary button-small"
            type="button"
            onClick={() => openRename(priceList)}
          >
            Renombrar
          </button>
        </div>
      ),
    },
  ];

  const removeProduct = products.data?.find((product) => product.id === removeTarget?.productId);

  return (
    <>
      <PageCard
        title="Listas configuradas"
        description="Precios especiales reutilizables entre clientes."
        actions={
          <button className="button button-primary" type="button" onClick={openCreate}>
            Crear lista
          </button>
        }
      >
        <QueryState
          error={priceLists.error}
          isEmpty={!priceLists.data?.length}
          isLoading={priceLists.isLoading}
          emptyTitle="Todavía no hay listas de precios"
          emptyDescription="Creá una lista para administrar precios especiales por producto."
        >
          <DataTable columns={columns} data={priceLists.data ?? []} getRowKey={(item) => item.id} />
        </QueryState>
      </PageCard>
      {selectedPriceListId ? (
        <PageCard
          title={selectedPriceList.data?.name ?? 'Detalle de lista'}
          description="Productos incluidos y sus precios especiales."
          actions={
            <button className="button button-secondary" type="button" onClick={closeDetail}>
              Cerrar detalle
            </button>
          }
        >
          <QueryState
            error={selectedPriceList.error}
            isEmpty={false}
            isLoading={selectedPriceList.isLoading}
            emptyTitle=""
            emptyDescription=""
          >
            {selectedPriceList.data ? (
              <PriceListDetail
                priceList={selectedPriceList.data}
                products={products.data ?? []}
                productsError={products.error}
                isProductsLoading={products.isLoading}
                onAddProduct={openAddProduct}
                onEditProduct={openEditProduct}
                onRemoveProduct={openRemoveProduct}
              />
            ) : null}
          </QueryState>
        </PageCard>
      ) : null}
      {isFormOpen ? (
        <Modal
          title={editingPriceList ? `Renombrar ${editingPriceList.name}` : 'Nueva lista de precios'}
          description="Definí un nombre para identificar la lista."
          onClose={closeForm}
        >
          <PriceListForm
            priceList={editingPriceList ?? undefined}
            onCancel={closeForm}
            onSuccess={closeForm}
          />
        </Modal>
      ) : null}
      {isProductPriceFormOpen && selectedPriceList.data ? (
        <Modal
          title={editingProductPrice ? 'Editar precio especial' : 'Agregar producto'}
          description={selectedPriceList.data.name}
          onClose={closeProductPriceForm}
        >
          <ProductPriceForm
            priceList={selectedPriceList.data}
            productPrice={editingProductPrice ?? undefined}
            products={products.data ?? []}
            onCancel={closeProductPriceForm}
            onSuccess={closeProductPriceForm}
          />
        </Modal>
      ) : null}
      {removeTarget ? (
        <Modal
          title="Quitar producto de la lista"
          description={removeProduct?.name ?? 'Producto seleccionado'}
          onClose={closeRemoveProduct}
        >
          <div className="form-stack">
            <p className="modal-note">
              El producto dejará de tener un precio especial y volverá a usar su precio base.
            </p>
            {removeProductPrice.error ? (
              <div className="form-error">{getProblemMessage(removeProductPrice.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeRemoveProduct}>
                Cancelar
              </button>
              <button
                className="button button-danger"
                disabled={removeProductPrice.isPending}
                type="button"
                onClick={confirmRemoveProduct}
              >
                {removeProductPrice.isPending ? 'Quitando...' : 'Quitar producto'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
