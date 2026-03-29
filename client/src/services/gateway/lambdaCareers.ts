/**
 * Lambda: Careers
 * AWS equivalent → GET /careers, GET /careers/{id} (Lambda: CareersFunction)
 */

import { invoke } from './gatewayClient';

export interface Career {
  id: string;
  title: string;
  description: string;
  icon?: string;
  skills?: string[];
}

export async function lambdaGetCareers(): Promise<Career[]> {
  const res = await invoke<never, Career[]>({ path: '/careers', method: 'GET' });
  if (res.error) throw new Error(res.error);
  return res.data ?? [];
}

export async function lambdaGetCareerById(id: string): Promise<Career> {
  const res = await invoke<never, Career>({
    path: '/careers/{id}',
    method: 'GET',
    pathParams: { id },
  });
  if (res.error) throw new Error(res.error);
  return res.data!;
}
