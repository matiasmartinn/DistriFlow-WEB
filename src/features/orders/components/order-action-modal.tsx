import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import { Modal } from 'shared/components/modal';
import type { OrderStatus } from 'shared/models/api-models';
import { formatMoney, shortId } from 'shared/utils/formatters';

export interface OrderActionTarget {
  id: string;
  customerName: string;
  status: OrderStatus;
  total: number;
  lineCount: number;
}

interface OrderActionModalProps {
  action: 'confirm' | 'cancel';
  error: ProblemDetails | null;
  isPending: boolean;
  target: OrderActionTarget;
  onClose: () => void;
  onConfirm: () => void;
}

export function OrderActionModal({
  action,
  error,
  isPending,
  target,
  onClose,
  onConfirm,
}: OrderActionModalProps) {
  const isConfirm = action === 'confirm';

  return (
    <Modal
      title={isConfirm ? 'Confirmar pedido' : 'Cancelar pedido'}
      description={`${target.customerName} · Pedido ${shortId(target.id)}`}
      onClose={onClose}
    >
      <div className="form-stack">
        <p className="modal-note">
          {isConfirm ? (
            <>
              Se confirmarán {target.lineCount} líneas por un total de{' '}
              <strong>{formatMoney(target.total)}</strong>. Al confirmar se descontará el stock
              disponible.
            </>
          ) : target.status === 'Confirmed' ? (
            'El pedido confirmado quedará cancelado y el stock descontado será repuesto.'
          ) : (
            'El borrador quedará cancelado y ya no podrá editarse.'
          )}
        </p>
        {error ? <div className="form-error">{getProblemMessage(error)}</div> : null}
        <div className="form-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Volver
          </button>
          <button
            className={`button ${isConfirm ? 'button-success' : 'button-danger'}`}
            disabled={isPending || (isConfirm && !target.lineCount)}
            type="button"
            onClick={onConfirm}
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
