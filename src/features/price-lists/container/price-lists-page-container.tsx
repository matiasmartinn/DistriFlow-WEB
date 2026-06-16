import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { useProductCatalog } from 'features/products/hooks';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { PriceListDto, ProductPriceDto } from 'shared/models/api-models';
import { formatDate } from 'shared/utils/formatters';

import {
  ActivatePriceListForm,
  PriceListDetail,
  PriceListForm,
  ProductPriceForm,
} from '../components';
import {
  useCreatePriceListVersion,
  useDeactivatePriceList,
  usePriceList,
  usePriceLists,
  usePriceListVersions,
  useRemoveProductPrice,
} from '../hooks';

const formatValidity = (priceList: PriceListDto) => {
  if (!priceList.validFromUtc) {
    return 'Sin vigencia';
  }

  return priceList.validUntilUtc
    ? `${formatDate(priceList.validFromUtc)} al ${formatDate(priceList.validUntilUtc)}`
    : `Desde ${formatDate(priceList.validFromUtc)}`;
};

export function PriceListsPageContainer() {
  const priceLists = usePriceLists(true, true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPriceList, setEditingPriceList] = useState<PriceListDto | null>(null);
  const [selectedPriceListId, setSelectedPriceListId] = useState<string | null>(null);
  const [isProductPriceFormOpen, setIsProductPriceFormOpen] = useState(false);
  const [editingProductPrice, setEditingProductPrice] = useState<ProductPriceDto | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ProductPriceDto | null>(null);
  const [activateTarget, setActivateTarget] = useState<PriceListDto | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<PriceListDto | null>(null);

  const selectedPriceList = usePriceList(selectedPriceListId);
  const versions = usePriceListVersions(selectedPriceList.data?.id ?? selectedPriceListId);
  const products = useProductCatalog(Boolean(selectedPriceListId));
  const removeProductPrice = useRemoveProductPrice();
  const createVersion = useCreatePriceListVersion();
  const deactivatePriceList = useDeactivatePriceList();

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

  const openActivate = (priceList: PriceListDto) => {
    setActivateTarget(priceList);
  };

  const closeActivate = () => {
    setActivateTarget(null);
  };

  const openDeactivate = (priceList: PriceListDto) => {
    deactivatePriceList.reset();
    setDeactivateTarget(priceList);
  };

  const closeDeactivate = () => {
    deactivatePriceList.reset();
    setDeactivateTarget(null);
  };

  const confirmDeactivate = () => {
    if (!deactivateTarget) {
      return;
    }

    deactivatePriceList.mutate(deactivateTarget.id, { onSuccess: closeDeactivate });
  };

  const handleCreateVersion = (priceList: PriceListDto) => {
    createVersion.mutate(priceList.id, {
      onSuccess: (nextVersion) => setSelectedPriceListId(nextVersion.id),
    });
  };

  const columns: DataTableColumn<PriceListDto>[] = [
    {
      header: 'Lista',
      render: (priceList) => (
        <span className="stacked-cell">
          <strong>{priceList.name}</strong>
          <small>Serie {priceList.seriesId.slice(0, 8).toUpperCase()}</small>
        </span>
      ),
    },
    { header: 'Versión', render: (priceList) => `v${priceList.version}` },
    { header: 'Estado', render: (priceList) => <StatusBadge status={priceList.status} /> },
    { header: 'Vigencia', render: formatValidity },
    {
      header: 'Productos',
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
            {priceList.status === 'Draft' ? 'Administrar precios' : 'Ver detalle'}
          </button>
          {priceList.status === 'Draft' ? (
            <>
              <button
                className="button button-secondary button-small"
                type="button"
                onClick={() => openRename(priceList)}
              >
                Renombrar
              </button>
              <button
                className="button button-success button-small"
                type="button"
                onClick={() => openActivate(priceList)}
              >
                Activar
              </button>
            </>
          ) : null}
          {priceList.status === 'Active' ? (
            <button
              className="button button-danger button-small"
              type="button"
              onClick={() => openDeactivate(priceList)}
            >
              Desactivar
            </button>
          ) : null}
          {priceList.status !== 'Draft' ? (
            <button
              className="button button-secondary button-small"
              disabled={createVersion.isPending}
              type="button"
              onClick={() => handleCreateVersion(priceList)}
            >
              Nueva versión
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  const versionsColumns: DataTableColumn<PriceListDto>[] = [
    { header: 'Versión', render: (priceList) => `v${priceList.version}` },
    { header: 'Estado', render: (priceList) => <StatusBadge status={priceList.status} /> },
    { header: 'Vigencia', render: formatValidity },
    {
      header: 'Acción',
      render: (priceList) => (
        <button
          className="button button-secondary button-small"
          type="button"
          onClick={() => setSelectedPriceListId(priceList.id)}
        >
          Ver versión
        </button>
      ),
    },
  ];

  const removeProduct = products.data?.find((product) => product.id === removeTarget?.productId);

  return (
    <>
      <PageCard
        title="Listas configuradas"
        description="Versiones de listas de precios reutilizables entre clientes."
        actions={
          <button className="button button-primary" type="button" onClick={openCreate}>
            Crear lista
          </button>
        }
      >
        {createVersion.error ? (
          <div className="inline-feedback form-error">{getProblemMessage(createVersion.error)}</div>
        ) : null}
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
          title={
            selectedPriceList.data
              ? `${selectedPriceList.data.name} · v${selectedPriceList.data.version}`
              : 'Detalle de lista'
          }
          description="Productos incluidos, vigencia y versiones de la serie."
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
          <div className="detail-toolbar">
            <p>Versiones de la misma lista.</p>
          </div>
          <QueryState
            error={versions.error}
            isEmpty={!versions.data?.length}
            isLoading={versions.isLoading}
            emptyTitle="No hay versiones para mostrar"
            emptyDescription="El backend no devolvió versiones para esta serie."
          >
            <DataTable
              columns={versionsColumns}
              data={versions.data ?? []}
              getRowKey={(item) => item.id}
            />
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
      {activateTarget ? (
        <Modal
          title="Activar versión"
          description={`${activateTarget.name} · v${activateTarget.version}`}
          onClose={closeActivate}
        >
          <ActivatePriceListForm
            priceList={activateTarget}
            onCancel={closeActivate}
            onSuccess={closeActivate}
          />
        </Modal>
      ) : null}
      {isProductPriceFormOpen && selectedPriceList.data ? (
        <Modal
          title={editingProductPrice ? 'Editar precio especial' : 'Agregar producto'}
          description={`${selectedPriceList.data.name} · v${selectedPriceList.data.version}`}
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
              El producto dejará de tener un precio especial en esta versión.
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
      {deactivateTarget ? (
        <Modal
          title="Desactivar lista activa"
          description={`${deactivateTarget.name} · v${deactivateTarget.version}`}
          onClose={closeDeactivate}
        >
          <div className="form-stack">
            <p className="modal-note">
              La versión dejará de estar vigente y no será usada para resolver nuevos precios.
            </p>
            {deactivatePriceList.error ? (
              <div className="form-error">{getProblemMessage(deactivatePriceList.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeDeactivate}>
                Cancelar
              </button>
              <button
                className="button button-danger"
                disabled={deactivatePriceList.isPending}
                type="button"
                onClick={confirmDeactivate}
              >
                {deactivatePriceList.isPending ? 'Desactivando...' : 'Desactivar'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
