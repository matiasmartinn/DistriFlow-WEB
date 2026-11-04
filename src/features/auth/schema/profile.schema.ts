import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Ingresá tu nombre.').max(200, 'El nombre no puede superar 200 caracteres.'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
