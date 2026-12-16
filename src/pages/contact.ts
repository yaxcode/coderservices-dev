import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  const token = request.headers.get('cf-turnstile-token');
  if (!token || token.length > 2048) {
    return Response.json({ error: 'Verificación de seguridad requerida' }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: 'Datos inválidos' }, { status: 400 });
  }

  try {
    const url = new URL('/contact', process.env.CONTACT_API_URL || import.meta.env.CONTACT_API_URL || 'https://core.kioneva.com');
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...Object(payload), turnstileToken: token }),
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });

    if (response.ok) return Response.json({ success: true });
    if (response.status === 400 || response.status === 403) {
      return Response.json({ error: 'Revisa los datos y completa la verificación de seguridad.' }, { status: response.status });
    }

    console.error('El backend de contacto devolvió el estado', response.status);
  } catch {
    console.error('No se pudo contactar al backend de contacto');
  }

  return Response.json({ error: 'No se pudo enviar el mensaje. Inténtalo de nuevo.' }, { status: 502 });
};
