import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { getProblemMessage } from 'app/api';

import { useCreateUser } from '../hooks/use-users';

const createUserSchema = z
  .object({
    name: z.string().min(2, 'Ingresá el nombre completo.'),
    email: z.string().email('Ingresá un email válido.'),
    role: z.enum(['Administrator', 'SalesRep']),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

type CreateUserFormValues = z.infer<typeof createUserSchema>;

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
        <input {...register('name')} />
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
