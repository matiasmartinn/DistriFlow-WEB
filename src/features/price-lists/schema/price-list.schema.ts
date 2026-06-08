import { z } from 'zod';

export const priceListSchema = z.object({
  name: z.string().trim().min(1, 'Ingresá el nombre de la lista.'),
});

export type PriceListFormValues = z.infer<typeof priceListSchema>;
