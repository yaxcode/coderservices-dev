export function tracketApiBase(): string {
  const configured =
    process.env.TRACKET_API_URL ||
    process.env.CONTACT_API_URL ||
    import.meta.env.TRACKET_API_URL ||
    import.meta.env.CONTACT_API_URL ||
    'https://core.kioneva.com';
  return String(configured).replace(/\/+$/, '');
}

export function tracketFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`${tracketApiBase()}${path}`, {
    ...init,
    redirect: 'error',
    signal: init.signal ?? AbortSignal.timeout(15000),
  });
}
