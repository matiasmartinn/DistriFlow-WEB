import { z } from 'zod';

export const stockManagementSchema = z
  .object({
    operation: z.enum(['increase', 'adjust']),
    amount: z
      .number({ error: 'Ingresá una cantidad válida.' })
      .min(0, 'La cantidad no puede ser negativa.'),
    isInitialLoad: z.boolean(),
    reason: z.string(),
  })
  .superRefine((values, context) => {
    if (values.operation === 'increase' && values.amount <= 0) {
      context.addIssue({
        code: 'custom',
        message: 'La cantidad a ingresar debe ser mayor a cero.',
        path: ['amount'],
      });
    }

    if (values.operation === 'adjust' && !values.reason.trim()) {
      context.addIssue({
        code: 'custom',
        message: 'Ingresá el motivo del ajuste.',
        path: ['reason'],
      });
    }
  });

export type StockManagementFormValues = z.infer<typeof stockManagementSchema>;
