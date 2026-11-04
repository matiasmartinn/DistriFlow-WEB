import { z } from 'zod';

export const customerSchema = z
  .object({
    name: z.string().trim().min(1, 'Ingresá el nombre del cliente.').max(200, 'El nombre no puede superar 200 caracteres.'),
    email: z.string().trim().email('Ingresá un email válido.'),
    phone: z.string().trim().min(1, 'Ingresá el teléfono.'),
    zone: z.string(),
    taxCondition: z.enum([
      'FinalConsumer',
      'Monotributo',
      'RegisteredResponsible',
      'Exempt',
    ]),
    street: z.string(),
    cityId: z.string(),
    zipCode: z.string(),
    priceListId: z.string(),
  })
  .superRefine((values, context) => {
    const hasAddress = Boolean(
      values.street.trim() || values.cityId.trim() || values.zipCode.trim(),
    );

    if (!hasAddress) {
      return;
    }

    if (!values.street.trim()) {
      context.addIssue({
        code: 'custom',
        message: 'Ingresá la calle para guardar la dirección.',
        path: ['street'],
      });
    }

    const cityId = Number(values.cityId);

    if (!Number.isInteger(cityId) || cityId <= 0) {
      context.addIssue({
        code: 'custom',
        message: 'Ingresá un Id de ciudad válido.',
        path: ['cityId'],
      });
    }
  });

export type CustomerFormValues = z.infer<typeof customerSchema>;
