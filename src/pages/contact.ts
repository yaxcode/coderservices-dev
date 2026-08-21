import nodemailer from 'nodemailer';

export async function POST({ request }) {
  const turnstileToken = request.headers.get('cf-turnstile-token');

  if (!turnstileToken) {
    return new Response(JSON.stringify({ error: 'Token de verificación requerido' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return new Response(
      JSON.stringify({ error: 'El servidor de correo no está configurado. Contacta al administrador.' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { name, email, phone, projectType, message } = payload;

  if (!name || !email || !message) {
    return new Response(JSON.stringify({ error: 'Faltan campos requeridos' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const transporter = nodemailer.createTransporter({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const turnstileSiteKey = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSiteKey) {
    const verification = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: new URLSearchParams({
          secret: turnstileSiteKey,
          response: turnstileToken,
        }),
      }
    );
    const verificationData = await verification.json();
    if (!verificationData.success) {
      return new Response(
        JSON.stringify({ error: 'Verificación de seguridad fallida' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }

  try {
    await transporter.sendMail({
      from: `"${name}" <${email}>`,
      to: SMTP_USER,
      subject: `Nuevo mensaje de contacto - ${projectType || 'General'}`,
      text: `
Nombre: ${name}
Email: ${email}
Teléfono: ${phone || 'No proporcionado'}
Tipo de proyecto: ${projectType || 'No especificado'}

Mensaje:
${message}
      `.trim(),
      replyTo: email,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'No se pudo enviar el mensaje. Inténtalo de nuevo.' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
