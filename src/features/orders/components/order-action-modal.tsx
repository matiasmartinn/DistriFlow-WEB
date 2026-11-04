import { useState } from 'react';

import { useOrder } from '../hooks/use-order';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import { Modal } from 'shared/components/modal';
import type { OrderStatus } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';

export interface OrderActionTarget {
  id: string;
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  total: number;
  lineCount: number;
  rowVersion: number;
}

interface OrderActionModalProps {
  action: 'confirm' | 'cancel';
  error: ProblemDetails | null;
  isPending: boolean;
  target: OrderActionTarget;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
}

export function OrderActionModal({
  action,
  error,
  isPending,
  target,
  onClose,
  onConfirm,
}: OrderActionModalProps) {
  const currentOrder = useOrder(target.id);
  const isStale = Boolean(currentOrder.data && currentOrder.data.rowVersion !== target.rowVersion);
  const isConfirm = action === 'confirm';
  const [reason, setReason] = useState('');
  const trimmedReason = reason.trim();

  return (
    <Modal
      title={isConfirm ? 'Confirmar pedido' : 'Cancelar pedido'}
      description={`${target.customerName} · Pedido ${target.orderNumber}`}
      onClose={onClose}
    >
      <div className="form-stack">
        <p className="modal-note">
          {isConfirm ? (
            <>
              Se confirmarán {target.lineCount} líneas por un total de{' '}
              <strong>{formatMoney(target.total)}</strong>. Al confirmar se descontará el stock
              segun la politica configurada para la distribuidora.
            </>
          ) : target.status === 'Confirmed' ? (
            'El pedido confirmado quedará cancelado y el stock descontado será repuesto.'
          ) : (
            'El borrador quedará cancelado y ya no podrá editarse.'
          )}
        </p>
        {!isConfirm ? (
          <label className="field">
            <span>Motivo de cancelación</span>
            <input
              autoFocus
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
        ) : null}
        {isStale ? <p className="form-error" role="alert">El pedido cambió. Volvé y revisá la versión actual antes de continuar.</p> : null}
        {error ? <div className="form-error">{getProblemMessage(error)}</div> : null}
        <div className="form-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Volver
          </button>
          <button
            className={`button ${isConfirm ? 'button-success' : 'button-danger'}`}
            disabled={isStale || currentOrder.isLoading || Boolean(currentOrder.error) || isPending || (isConfirm && !target.lineCount) || (!isConfirm && !trimmedReason)}
            type="button"
            onClick={() => { if (!isStale) onConfirm(trimmedReason); }}
          >
            {isPending
              ? isConfirm
                ? 'Confirmando...'
                : 'Cancelando...'
              : isConfirm
                ? 'Confirmar pedido'
                : 'Cancelar pedido'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
