/**
 * Gateway Service Layer — barrel export
 *
 * Import from here in your components:
 *   import { lambdaGetCareers, lambdaGetQuestions } from '@/services/gateway';
 *
 * Migration path to AWS:
 *   1. Set VITE_AWS_API_URL in .env
 *   2. Replace gatewayClient.ts invoke() with axios to API Gateway
 *   3. Done — no component or hook changes needed
 */

export * from './types';
export * from './lambdaQuestions';
export * from './lambdaCareers';
export * from './lambdaProgress';
export * from './lambdaEvaluations';
export * from './lambdaUserProfile';
