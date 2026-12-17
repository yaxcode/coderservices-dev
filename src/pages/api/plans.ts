import type { APIRoute } from 'astro';
import { tracketFetch } from '../../lib/tracket';

export const GET: APIRoute = async () => {
  try {
    const response = await tracketFetch('/public/plans', {
      headers: { accept: 'application/json' },
    });
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return Response.json(
      { error: 'No se pudieron cargar los planes.' },
      { status: 502 },
    );
  }
};
