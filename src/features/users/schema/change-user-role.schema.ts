import { z } from 'zod';

export const changeUserRoleSchema = z.object({
  role: z.enum(['Administrator', 'SalesRep']),
});

export type ChangeUserRoleFormValues = z.infer<typeof changeUserRoleSchema>;
