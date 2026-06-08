import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';

import { useCreateUser } from '../hooks';
import { createUserSchema } from '../schema/create-user.schema';
import type { CreateUserFormValues } from '../schema/create-user.schema';

interface CreateUserFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export function CreateUserForm({ onCancel, onSuccess }: CreateUserFormProps) {
  const createUser = useCreateUser();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'SalesRep',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    createUser.mutate(
      {
        name: values.name,
        email: values.email,
        role: values.role,
        password: values.password,
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Nombre completo</span>
        <input autoFocus {...register('name')} />
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>
      <label className="field">
        <span>Email</span>
        <input type="email" {...register('email')} />
        {errors.email ? <small>{errors.email.message}</small> : null}
      </label>
      <label className="field">
        <span>Rol</span>
        <select {...register('role')}>
          <option value="SalesRep">Preventista</option>
          <option value="Administrator">Administrador</option>
        </select>
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Contraseña</span>
          <input type="password" {...register('password')} />
          {errors.password ? <small>{errors.password.message}</small> : null}
        </label>
        <label className="field">
          <span>Confirmar contraseña</span>
          <input type="password" {...register('confirmPassword')} />
          {errors.confirmPassword ? <small>{errors.confirmPassword.message}</small> : null}
        </label>
      </div>
      {createUser.error ? <div className="form-error">{getProblemMessage(createUser.error)}</div> : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={createUser.isPending} type="submit">
          {createUser.isPending ? 'Creando...' : 'Crear usuario'}
        </button>
      </div>
    </form>
  );
}
