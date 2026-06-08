import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { UserDto } from 'shared/models/api-models';

import { useChangeUserRole } from '../hooks';
import { changeUserRoleSchema } from '../schema/change-user-role.schema';
import type { ChangeUserRoleFormValues } from '../schema/change-user-role.schema';

interface ChangeUserRoleFormProps {
  user: UserDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function ChangeUserRoleForm({ user, onCancel, onSuccess }: ChangeUserRoleFormProps) {
  const changeUserRole = useChangeUserRole();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangeUserRoleFormValues>({
    resolver: zodResolver(changeUserRoleSchema),
    defaultValues: { role: user.role },
  });

  const onSubmit = handleSubmit((values) => {
    changeUserRole.mutate({ id: user.id, request: { role: values.role } }, { onSuccess });
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Rol</span>
        <select autoFocus {...register('role')}>
          <option value="SalesRep">Preventista</option>
          <option value="Administrator">Administrador</option>
        </select>
        {errors.role ? <small>{errors.role.message}</small> : null}
      </label>
      <p className="modal-note">Seleccioná el rol administrativo que tendrá el usuario.</p>
      {changeUserRole.error ? (
        <div className="form-error">{getProblemMessage(changeUserRole.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={changeUserRole.isPending} type="submit">
          {changeUserRole.isPending ? 'Guardando...' : 'Guardar rol'}
        </button>
      </div>
    </form>
  );
}
