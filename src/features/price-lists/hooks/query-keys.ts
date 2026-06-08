export const priceListsQueryKeys = {
  all: ['price-lists'] as const,
  detail: (id: string) => ['price-lists', id] as const,
};
