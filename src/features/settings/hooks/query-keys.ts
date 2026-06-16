export const settingsQueryKeys = {
  all: ['settings'] as const,
  distributorConfiguration: () => [...settingsQueryKeys.all, 'distributor-configuration'] as const,
};
