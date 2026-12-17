import type { APIRoute } from 'astro';
import { tracketFetch } from '../../lib/tracket';

export const POST: APIRoute = async ({ request }) => {
  let body: string;
  try {
    body = await request.text();
    JSON.parse(body);
  } catch {
    return Response.json({ error: 'Datos inválidos.' }, { status: 400 });
  }

  try {
    const response = await tracketFetch('/auth/reset-password', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body,
    });
    const responseBody = await response.text();
    return new Response(responseBody, {
      status: response.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return Response.json(
      { error: 'No se pudo activar la cuenta. Inténtalo de nuevo.' },
      { status: 502 },
    );
  }
};
