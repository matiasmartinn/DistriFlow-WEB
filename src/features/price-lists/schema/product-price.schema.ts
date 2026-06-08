import { z } from 'zod';

export const productPriceSchema = z.object({
  productId: z.string().min(1, 'Seleccioná un producto.'),
  price: z
    .number({ error: 'Ingresá un precio válido.' })
    .min(0, 'El precio no puede ser negativo.'),
});

export type ProductPriceFormValues = z.infer<typeof productPriceSchema>;
