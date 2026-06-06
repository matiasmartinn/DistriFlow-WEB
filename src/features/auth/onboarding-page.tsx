import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { getProblemMessage } from 'app/api';
import { PATHS } from 'app/router/paths';

import { useRegisterDistributor } from './hooks/use-register-distributor';

const onboardingSchema = z
  .object({
    distributorName: z.string().min(2, 'Ingresá el nombre de la distribuidora.'),
    distributorEmail: z.string().email('Ingresá un email válido.'),
    distributorPhone: z.string().min(6, 'Ingresá un teléfono válido.'),
    administratorName: z.string().min(2, 'Ingresá el nombre del administrador.'),
    administratorEmail: z.string().email('Ingresá un email válido.'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

export function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const registerDistributor = useRegisterDistributor();
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      distributorName: '',
      distributorEmail: '',
      distributorPhone: '',
      administratorName: '',
      administratorEmail: '',
      password: '',
      confirmPassword: '',
    },
  });

  const nextDistributorStep = async () => {
    if (await trigger(['distributorName', 'distributorEmail', 'distributorPhone'])) {
      setStep(2);
    }
  };

  const nextAdministratorStep = async () => {
    if (await trigger(['administratorName', 'administratorEmail', 'password', 'confirmPassword'])) {
      setStep(3);
    }
  };

  const onSubmit = handleSubmit((values) => {
    registerDistributor.mutate(
      {
        distributor: {
          name: values.distributorName,
          email: values.distributorEmail,
          phone: values.distributorPhone,
        },
        administrator: {
          name: values.administratorName,
          email: values.administratorEmail,
          password: values.password,
        },
      },
      {
        onSuccess: (response) => {
          navigate(PATHS.public.login, {
            replace: true,
            state: { distributorId: response.distributor.id },
          });
        },
      },
    );
  });

  const values = getValues();

  return (
    <div className="auth-card auth-card-wide">
      <p className="eyebrow">Alta inicial</p>
      <h2>Creá tu espacio en DistriFlow</h2>
      <div className="steps" aria-label={`Paso ${step} de 3`}>
        {[1, 2, 3].map((number) => (
          <span className={number <= step ? 'active' : ''} key={number}>
            {number}
          </span>
        ))}
      </div>
      <form className="form-stack" onSubmit={onSubmit}>
        {step === 1 ? (
          <>
            <h3>Datos de la distribuidora</h3>
            <label className="field">
              <span>Nombre</span>
              <input {...register('distributorName')} />
              {errors.distributorName ? <small>{errors.distributorName.message}</small> : null}
            </label>
            <div className="form-grid">
              <label className="field">
                <span>Email</span>
                <input type="email" {...register('distributorEmail')} />
                {errors.distributorEmail ? <small>{errors.distributorEmail.message}</small> : null}
              </label>
              <label className="field">
                <span>Teléfono</span>
                <input {...register('distributorPhone')} />
                {errors.distributorPhone ? <small>{errors.distributorPhone.message}</small> : null}
              </label>
            </div>
            <button className="button button-primary" type="button" onClick={nextDistributorStep}>
              Continuar
            </button>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <h3>Cuenta administradora</h3>
            <label className="field">
              <span>Nombre completo</span>
              <input {...register('administratorName')} />
              {errors.administratorName ? <small>{errors.administratorName.message}</small> : null}
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" {...register('administratorEmail')} />
              {errors.administratorEmail ? <small>{errors.administratorEmail.message}</small> : null}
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
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={() => setStep(1)}>
                Volver
              </button>
              <button className="button button-primary" type="button" onClick={nextAdministratorStep}>
                Continuar
              </button>
            </div>
          </>
        ) : null}
        {step === 3 ? (
          <>
            <h3>Confirmá los datos</h3>
            <div className="summary-box">
              <span>Distribuidora</span>
              <strong>{values.distributorName}</strong>
              <span>Contacto</span>
              <strong>{values.distributorEmail} · {values.distributorPhone}</strong>
              <span>Administrador</span>
              <strong>{values.administratorName} · {values.administratorEmail}</strong>
            </div>
            {registerDistributor.error ? (
              <div className="form-error">{getProblemMessage(registerDistributor.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={() => setStep(2)}>
                Volver
              </button>
              <button
                className="button button-primary"
                disabled={registerDistributor.isPending}
                type="submit"
              >
                {registerDistributor.isPending ? 'Creando...' : 'Crear distribuidora y cuenta administradora'}
              </button>
            </div>
          </>
        ) : null}
      </form>
      <p className="auth-footer">
        ¿Ya tenés una cuenta? <Link to={PATHS.public.login}>Volver al login</Link>
      </p>
    </div>
  );
}
