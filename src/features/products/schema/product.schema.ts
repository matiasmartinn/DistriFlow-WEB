import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Ingresá el nombre del producto.'),
  sku: z.string(),
  saleUnit: z.string().trim().min(1, 'Ingresá la unidad de venta.'),
  basePrice: z
    .number({ error: 'Ingresá un precio base válido.' })
    .min(0, 'El precio base no puede ser negativo.'),
});

export type ProductFormValues = z.infer<typeof productSchema>;
