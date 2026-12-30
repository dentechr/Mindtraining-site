// Stuurt de inlogcode via EmailJS (dat gebruik je al voor je contactformulier).
import { env } from './http';
import type { Lang } from './config';

export async function sendCode(to: string, code: string, lang: Lang) {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      service_id: env('EMAILJS_SERVICE_ID'),
      template_id: env('EMAILJS_CODE_TEMPLATE_ID'),
      user_id: env('EMAILJS_PUBLIC_KEY'),
      accessToken: env('EMAILJS_PRIVATE_KEY'),
      template_params: {
        to_email: to,
        code,
        subject: lang === 'en' ? `Your Mind Training code: ${code}` : `Je Mind Training-code: ${code}`,
        message:
          lang === 'en'
            ? `Your code is ${code}. It is valid for 10 minutes. Didn't request it? Then you can ignore this email.`
            : `Je code is ${code}. Hij is 10 minuten geldig. Heb je hem niet aangevraagd? Dan kun je deze mail negeren.`,
      },
    }),
  });
  if (!res.ok) throw new Error(`EmailJS ${res.status}: ${await res.text()}`);
}
