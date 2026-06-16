import { z } from 'zod';

export const activatePriceListSchema = z
  .object({
    validFrom: z.string().min(1, 'Ingresá la fecha de inicio de vigencia.'),
    validUntil: z.string(),
  })
  .superRefine((values, context) => {
    if (!values.validUntil) {
      return;
    }

    if (values.validUntil <= values.validFrom) {
      context.addIssue({
        code: 'custom',
        message: 'La fecha de fin debe ser posterior a la fecha de inicio.',
        path: ['validUntil'],
      });
    }
  });

export type ActivatePriceListFormValues = z.infer<typeof activatePriceListSchema>;
