import { NextResponse } from 'next/server';
import { GrugError } from './grug';

/** Runs a route body; GrugError → its status + JSON, anything else → 500. */
export async function handle(fn: () => Promise<unknown>, headers?: HeadersInit): Promise<NextResponse> {
  try {
    return NextResponse.json(await fn(), { headers });
  } catch (e) {
    if (e instanceof GrugError) return NextResponse.json({ error: e.message, ...e.extra }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new GrugError('JSON body required', 400);
  return body as Record<string, unknown>;
}
