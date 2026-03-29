/**
 * useLambdaMutation
 * Write-operation hook — mirrors POST/PUT/DELETE Lambda invocations via API Gateway.
 * Currently backed by Supabase via the gateway client.
 *
 * Usage:
 *   const { mutate, loading, error } = useLambdaMutation(lambdaSubmitEvaluation);
 *   await mutate(submissionPayload);
 */

import { useState, useCallback } from 'react';

interface LambdaMutationState<TData> {
  mutate: (variables: any) => Promise<TData | null>;
  loading: boolean;
  error: string | null;
  data: TData | null;
  reset: () => void;
}

export function useLambdaMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>
): LambdaMutationState<TData> {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TData | null>(null);

  const mutate = useCallback(
    async (variables: TVariables): Promise<TData | null> => {
      setLoading(true);
      setError(null);
      try {
        const result = await mutationFn(variables);
        setData(result);
        return result;
      } catch (e: any) {
        setError(e?.message ?? 'Mutation failed');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [mutationFn]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { mutate, loading, error, data, reset };
}
