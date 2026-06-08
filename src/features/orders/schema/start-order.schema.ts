import { z } from 'zod';

export const startOrderSchema = z.object({
  customerId: z.string().min(1, 'Seleccioná un cliente.'),
});

export type StartOrderFormValues = z.infer<typeof startOrderSchema>;
