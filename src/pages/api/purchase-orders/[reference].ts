import type { APIRoute } from 'astro';
import { tracketFetch } from '../../../lib/tracket';

export const GET: APIRoute = async ({ params }) => {
  const reference = String(params.reference ?? '').trim();
  if (!/^[A-Za-z0-9-]{4,64}$/.test(reference)) {
    return Response.json({ error: 'Referencia inválida.' }, { status: 400 });
  }
  try {
    const response = await tracketFetch(
      `/public/purchase-orders/${encodeURIComponent(reference)}`,
      { headers: { accept: 'application/json' } },
    );
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return Response.json(
      { error: 'No se pudo consultar la orden.' },
      { status: 502 },
    );
  }
};
