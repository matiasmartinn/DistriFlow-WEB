export const customersQueryKeys = {
  all: ['customers'] as const,
  list: (filters: unknown) => [...customersQueryKeys.all, 'list', filters] as const,
};
