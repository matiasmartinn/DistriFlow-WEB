import { z } from 'zod';

export const createUserSchema = z
  .object({
    name: z.string().trim().min(2, 'Ingresá el nombre completo.'),
    email: z.string().trim().email('Ingresá un email válido.'),
    role: z.enum(['Administrator', 'SalesRep']),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export type CreateUserFormValues = z.infer<typeof createUserSchema>;
