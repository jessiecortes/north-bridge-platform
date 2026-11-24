import { useQueryClient } from '@tanstack/react-query';
import {
  getListPlacementsQueryKey,
  getListApplicationsQueryKey,
  getListCohortQueryKey,
  getGetImpactQueryKey,
} from '@workspace/api-client-react';

export const REFRESH = { refetchInterval: 30_000 } as const;

export const cad = (n: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);

export const decisionMonth = (duration: number) => Math.min(10, duration);

export const TRACKS = [
  { value: 'all', label: 'All tracks' },
  { value: 'Customer Research', label: 'Customer & User Research' },
  { value: 'Technical Content', label: 'Technical Content & DevRel' },
  { value: 'Software & Data', label: 'Junior Software / Data' },
] as const;

export function useInvalidateAll() {
  const qc = useQueryClient();
  return () =>
    Promise.all(
      [getListPlacementsQueryKey(), getListApplicationsQueryKey(), getListCohortQueryKey(), getGetImpactQueryKey()].map(
        (queryKey) => qc.invalidateQueries({ queryKey }),
      ),
    );
}
