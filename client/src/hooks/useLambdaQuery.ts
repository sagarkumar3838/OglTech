/**
 * useLambdaQuery
 * Generic data-fetching hook — mirrors what you'd use with AWS API Gateway + Lambda.
 * Currently backed by Supabase via the gateway client.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useLambdaQuery(() => lambdaGetCareers());
 */

import { useState, useEffect, useCallback, useRef } from 'react';

interface LambdaQueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useLambdaQuery<T>(
  queryFn: () => Promise<T>,
  deps: any[] = []
): LambdaQueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await queryFn();
      if (mountedRef.current) setData(result);
    } catch (e: any) {
      if (mountedRef.current) setError(e?.message ?? 'Request failed');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    mountedRef.current = true;
    execute();
    return () => { mountedRef.current = false; };
  }, [execute]);

  return { data, loading, error, refetch: execute };
}
