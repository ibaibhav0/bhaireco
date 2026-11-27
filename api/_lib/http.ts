import { createHash, randomUUID } from 'node:crypto';

export interface ApiMeta {
  requestId: string;
  latencyMs: number;
  cacheHit?: boolean;
  source?: string;
  [key: string]: unknown;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta: ApiMeta;
}

export function createRequestId(): string {
  return randomUUID().slice(0, 8);
}

export function computeWeakEtag(payload: string): string {
  const hash = createHash('sha256').update(payload).digest('base64url').slice(0, 18);
  return `W/"${hash}"`;
}

export function jsonResponse<T>(
  request: Request,
  data: T,
  options: {
    status?: number;
    startedAt: number;
    requestId?: string;
    cacheControl?: string;
    cacheHit?: boolean;
    source?: string;
    extraMeta?: Record<string, unknown>;
  }
): Response {
  const requestId = options.requestId ?? createRequestId();
  const envelope: ApiEnvelope<T> = {
    ok: true,
    data,
    meta: {
      requestId,
      latencyMs: Math.max(0, Math.round(performance.now() - options.startedAt)),
      ...(options.cacheHit !== undefined ? { cacheHit: options.cacheHit } : {}),
      ...(options.source ? { source: options.source } : {}),
      ...(options.extraMeta ?? {}),
    },
  };

  const body = JSON.stringify(envelope);
  // Hash strictly the deterministic data payload (excluding ephemeral requestId/latencyMs)
  const etag = computeWeakEtag(JSON.stringify(data));
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': options.cacheControl ?? 'public, s-maxage=300, stale-while-revalidate=3600',
    'X-Request-Id': requestId,
    ETag: etag,
    'X-Content-Type-Options': 'nosniff',
  });

  const ifNoneMatch = request.headers.get('if-none-match');
  if (ifNoneMatch && ifNoneMatch.split(',').some((tag) => tag.trim() === etag || tag.trim() === '*')) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(body, {
    status: options.status ?? 200,
    headers,
  });
}

export function errorResponse(
  code: string,
  message: string,
  status: number,
  startedAt: number,
  requestId = createRequestId()
): Response {
  const envelope: ApiEnvelope<never> = {
    ok: false,
    error: { code, message },
    meta: {
      requestId,
      latencyMs: Math.max(0, Math.round(performance.now() - startedAt)),
    },
  };

  return new Response(JSON.stringify(envelope), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Request-Id': requestId,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function parseBoundedInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number
): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}
