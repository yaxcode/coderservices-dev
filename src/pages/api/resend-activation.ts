import type { APIRoute } from 'astro';
import { tracketFetch } from '../../lib/tracket';

export const POST: APIRoute = async ({ request }) => {
  let reference = '';
  try {
    const data = await request.json();
    reference = String(data?.reference ?? '').trim();
  } catch {
    return Response.json({ error: 'Datos inválidos.' }, { status: 400 });
  }
  if (!/^[A-Za-z0-9-]{4,64}$/.test(reference)) {
    return Response.json({ error: 'Referencia inválida.' }, { status: 400 });
  }
  try {
    const response = await tracketFetch(
      `/public/purchase-orders/${encodeURIComponent(reference)}/resend-activation`,
      {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: '{}',
      },
    );
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return Response.json(
      { error: 'No se pudo reenviar el correo de activación.' },
      { status: 502 },
    );
  }
};
