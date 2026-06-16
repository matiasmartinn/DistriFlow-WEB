export const priceListsQueryKeys = {
  all: ['price-lists'] as const,
  list: (includeInactive: boolean) => [...priceListsQueryKeys.all, 'list', includeInactive] as const,
  detail: (id: string) => ['price-lists', id] as const,
  versions: (id: string) => ['price-lists', id, 'versions'] as const,
};
