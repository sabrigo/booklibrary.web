import { describe, it, expect } from 'vitest';
import { parseApiError, ApiError } from './problemDetails';

function makeResponse(status: number, body: unknown, contentType = 'application/json') {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': contentType },
  });
}

describe('parseApiError', () => {
  it('extracts detail from problem+json', async () => {
    const res = makeResponse(409, { detail: 'Already borrowed' }, 'application/problem+json');
    const err = await parseApiError(res);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.message).toBe('Already borrowed');
  });

  it('falls back to title when detail is absent', async () => {
    const res = makeResponse(404, { title: 'Not Found' });
    const err = await parseApiError(res);
    expect(err.message).toBe('Not Found');
  });

  it('falls back to HTTP status string for plain responses', async () => {
    const res = new Response('Internal Server Error', {
      status: 500,
      headers: { 'Content-Type': 'text/plain' },
    });
    const err = await parseApiError(res);
    expect(err.status).toBe(500);
    expect(err.message).toContain('500');
  });

  it('exposes validation errors map', async () => {
    const res = makeResponse(400, {
      title: 'Validation failed',
      errors: { title: ['Too long'] },
    });
    const err = await parseApiError(res);
    expect(err.problem?.errors?.['title']).toEqual(['Too long']);
  });
});
