import { z } from 'zod';

export const distributorConfigurationSchema = z.object({
  stockPolicy: z.enum(['RequireAvailableStock', 'AllowNegativeStock']),
  priceFallbackPolicy: z.enum(['UseLastValidPrice', 'RejectOrder']),
  orderNumberPrefix: z.string().max(12, 'Usá hasta 12 caracteres.').optional(),
  nextOrderNumber: z
    .number()
    .int('Ingresá un número entero.')
    .min(1, 'El próximo número debe ser mayor a cero.'),
  timeZone: z.string().min(1, 'Seleccioná una zona horaria.'),
});

export type DistributorConfigurationFormValues = z.infer<
  typeof distributorConfigurationSchema
>;
