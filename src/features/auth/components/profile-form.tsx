import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import { useAuthStore } from 'store/auth-store';

import { useUpdateCurrentName } from '../hooks/use-update-current-name';
import { profileSchema } from '../schema/profile.schema';
import type { ProfileFormValues } from '../schema/profile.schema';

interface ProfileFormProps {
  onClose: () => void;
}

export function ProfileForm({ onClose }: ProfileFormProps) {
  const name = useAuthStore((state) => state.user?.name ?? '');
  const updateName = useUpdateCurrentName();
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name },
  });

  return (
    <form className="form-stack" onSubmit={handleSubmit((values) => updateName.mutate(values, { onSuccess: onClose }))}>
      <label className="field">
        <span>Nombre completo</span>
        <input autoFocus maxLength={200} autoComplete="name" {...register('name')} />
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>
      {updateName.error ? <div className="form-error" role="alert">{getProblemMessage(updateName.error)}</div> : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onClose}>Cancelar</button>
        <button className="button button-primary" disabled={updateName.isPending || !isDirty} type="submit">
          {updateName.isPending ? 'Guardando...' : 'Guardar nombre'}
        </button>
      </div>
    </form>
  );
}
