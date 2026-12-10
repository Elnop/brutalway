import { useEffect } from 'react';
import { analyticsTracker } from '@/shared/features/analytics/analyticsTracker.ts';

export function useAppOpened(): void {
  useEffect(() => {
    analyticsTracker.track('app_opened');
  }, []);
}
