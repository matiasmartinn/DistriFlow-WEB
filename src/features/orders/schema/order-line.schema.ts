import { z } from 'zod';

export const orderLineSchema = z.object({
  productId: z.string().min(1, 'Seleccioná un producto.'),
  amount: z
    .number({ error: 'Ingresá una cantidad válida.' })
    .positive('La cantidad debe ser mayor a cero.'),
});

export type OrderLineFormValues = z.infer<typeof orderLineSchema>;
