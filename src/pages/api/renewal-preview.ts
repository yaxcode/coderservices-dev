import type { APIRoute } from 'astro';
import { tracketFetch } from '../../lib/tracket';

export const GET: APIRoute = async ({ url }) => {
  const email = (url.searchParams.get('email') || '').trim();
  const reference = (url.searchParams.get('reference') || '').trim();
  if (!email || !reference) {
    return Response.json(
      { error: 'Indica el correo y la referencia de tu compra.' },
      { status: 400 },
    );
  }
  try {
    const query = new URLSearchParams({ email, reference });
    const response = await tracketFetch(
      `/public/renewals/lookup?${query.toString()}`,
      { headers: { accept: 'application/json' } },
    );
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return Response.json(
      { error: 'No se pudo consultar tu plan actual.' },
      { status: 502 },
    );
  }
};
