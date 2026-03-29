/**
 * Gateway Client — Supabase Adapter
 *
 * This is the ONLY file that touches Supabase directly.
 * To migrate to AWS API Gateway: replace this file's `invoke` implementation
 * with an axios call to VITE_AWS_API_URL. All hooks and services stay the same.
 *
 * AWS equivalent:
 *   POST https://{api-id}.execute-api.{region}.amazonaws.com/{stage}/{path}
 *   Headers: { Authorization: Bearer <cognito-token>, x-api-key: <key> }
 */

import { supabase } from '../../config/supabase';
import type { GatewayRequest, GatewayResponse } from './types';

function makeRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function ok<T>(data: T, statusCode = 200): GatewayResponse<T> {
  return { data, error: null, statusCode, requestId: makeRequestId() };
}

function err(message: string, statusCode = 500): GatewayResponse<null> {
  return { data: null, error: message, statusCode, requestId: makeRequestId() };
}

/**
 * Route table — maps path patterns to Supabase operations.
 * Mirrors what Lambda functions would handle behind API Gateway.
 */
async function routeRequest<TBody, TData>(
  req: GatewayRequest<TBody>
): Promise<GatewayResponse<TData>> {
  const { path, method, body, queryParams, pathParams } = req;

  try {
    // ── /questions ──────────────────────────────────────────────────────────
    if (path === '/questions' && method === 'GET') {
      const { skill, level, limit = 10, type } = queryParams as any;
      let q = supabase.from('questions').select('*').eq('skill', skill).eq('level', level);
      if (type) q = q.eq('type', type);
      q = q.limit(Number(limit));
      const { data, error } = await q;
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    // ── /careers ─────────────────────────────────────────────────────────────
    if (path === '/careers' && method === 'GET') {
      const { data, error } = await supabase.from('careers').select('*').order('title');
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    if (path === '/careers/{id}' && method === 'GET') {
      const { data, error } = await supabase
        .from('careers')
        .select('*')
        .eq('id', pathParams!.id)
        .single();
      if (error) return err(error.message, 404) as any;
      return ok(data) as any;
    }

    // ── /progress ─────────────────────────────────────────────────────────────
    if (path === '/progress/{userId}' && method === 'GET') {
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', pathParams!.userId);
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    if (path === '/progress' && method === 'POST') {
      const { data, error } = await supabase
        .from('user_progress')
        .upsert(body as any)
        .select()
        .single();
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    // ── /evaluations ──────────────────────────────────────────────────────────
    if (path === '/evaluations' && method === 'POST') {
      const { data, error } = await supabase
        .from('scorecards')
        .insert(body as any)
        .select()
        .single();
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    if (path === '/evaluations/{userId}' && method === 'GET') {
      const { data, error } = await supabase
        .from('scorecards')
        .select('*')
        .eq('user_id', pathParams!.userId)
        .order('created_at', { ascending: false });
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    // ── /user-profile ─────────────────────────────────────────────────────────
    if (path === '/user-profile/{userId}' && method === 'GET') {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', pathParams!.userId)
        .single();
      if (error) return err(error.message, 404) as any;
      return ok(data) as any;
    }

    if (path === '/user-profile' && method === 'PUT') {
      const { data, error } = await supabase
        .from('user_profiles')
        .upsert(body as any)
        .select()
        .single();
      if (error) return err(error.message, 400) as any;
      return ok(data) as any;
    }

    return err(`No route matched: ${method} ${path}`, 404) as any;
  } catch (e: any) {
    return err(e?.message ?? 'Internal gateway error', 500) as any;
  }
}

/** Public invoke — the single entry point, mirrors API Gateway's invoke API */
export async function invoke<TBody = unknown, TData = unknown>(
  req: GatewayRequest<TBody>
): Promise<GatewayResponse<TData>> {
  return routeRequest<TBody, TData>(req);
}
