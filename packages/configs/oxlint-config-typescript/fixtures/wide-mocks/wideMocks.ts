jest.mock('@/features/shell/components/orchestrators/AppProvidersContainer/AppProvidersContainer', () => require('@/features/shell/components/orchestrators/AppProvidersContainer/AppProvidersContainer'));
vi.mock('@/features/shell/components/orchestrators/AppProvidersContainer/AppProvidersContainer', () => import('@/features/shell/components/orchestrators/AppProvidersContainer/AppProvidersContainer'));
jest.mock(
  '@/features/shell/components/orchestrators/AppProvidersContainerAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  () =>
    require('@/features/shell/components/orchestrators/AppProvidersContainerAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'),
);
vi.mock(
  '@/features/shell/components/orchestrators/AppProvidersContainerAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  async () =>
    await import('@/features/shell/components/orchestrators/AppProvidersContainerAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'),
);
jest.mock('@/features/shell/components/orchestrators/AppProvidersContainer/AppProvidersContainer', () => ({ ...jest.requireActual('@/features/shell/components/orchestrators/AppProvidersContainer/AppProvidersContainer'), flag: true }));
