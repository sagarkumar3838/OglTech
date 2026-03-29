/**
 * Gateway Types
 * Mirrors AWS API Gateway request/response shapes.
 * When migrating to AWS: swap the adapter in gatewayClient.ts — no component changes needed.
 */

export interface GatewayRequest<TBody = unknown> {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: TBody;
  queryParams?: Record<string, string | number | boolean>;
  pathParams?: Record<string, string>;
}

export interface GatewayResponse<TData = unknown> {
  data: TData | null;
  error: string | null;
  statusCode: number;
  /** Maps to X-Request-ID header on real API Gateway */
  requestId: string;
}

export type LambdaHandler<TBody = unknown, TData = unknown> = (
  req: GatewayRequest<TBody>
) => Promise<GatewayResponse<TData>>;
