import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { getProblemMessage, queryClient } from 'app/api';
import { PATHS } from 'app/router/paths';
import { useAuthStore } from 'store/auth-store';

import { useLogin } from './hooks/use-login';

const loginSchema = z.object({
  distributorId: z.string().uuid('Ingresá un Id de distribuidora válido.'),
  email: z.string().email('Ingresá un email válido.'),
  password: z.string().min(1, 'Ingresá tu contraseña.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginLocationState {
  distributorId?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setLogin = useAuthStore((state) => state.setLogin);
  const login = useLogin();
  const distributorId = (location.state as LoginLocationState | null)?.distributorId ?? '';
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { distributorId, email: '', password: '' },
  });

  useEffect(() => {
    if (distributorId) {
      setValue('distributorId', distributorId);
    }
  }, [distributorId, setValue]);

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: async (response) => {
        setLogin(response);
        await queryClient.invalidateQueries({ queryKey: ['auth', 'current-user'] });
        navigate(PATHS.app.dashboard, { replace: true });
      },
    });
  });

  return (
    <div className="auth-card">
      <p className="eyebrow">Bienvenido</p>
      <h2>Ingresá a tu distribuidora</h2>
      <p className="auth-intro">Usá el identificador de tu distribuidora y tus credenciales.</p>
      <form className="form-stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Id de distribuidora</span>
          <input placeholder="00000000-0000-0000-0000-000000000000" {...register('distributorId')} />
          {errors.distributorId ? <small>{errors.distributorId.message}</small> : null}
        </label>
        <label className="field">
          <span>Email</span>
          <input autoComplete="email" type="email" placeholder="nombre@distribuidora.com" {...register('email')} />
          {errors.email ? <small>{errors.email.message}</small> : null}
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input autoComplete="current-password" type="password" {...register('password')} />
          {errors.password ? <small>{errors.password.message}</small> : null}
        </label>
        {login.error ? <div className="form-error">{getProblemMessage(login.error)}</div> : null}
        <button className="button button-primary button-full" disabled={login.isPending} type="submit">
          {login.isPending ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
      <p className="auth-footer">
        ¿Tu distribuidora todavía no usa DistriFlow?{' '}
        <Link to={PATHS.public.onboarding}>Registrar distribuidora</Link>
      </p>
    </div>
  );
}
