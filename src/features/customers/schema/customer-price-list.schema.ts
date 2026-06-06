import { z } from 'zod';

export const customerPriceListSchema = z.object({
  priceListId: z.string(),
});

export type CustomerPriceListFormValues = z.infer<typeof customerPriceListSchema>;
