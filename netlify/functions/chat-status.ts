// Geeft terug hoeveel vragen iemand nog heeft.
import { readToken } from '../lib/auth';
import { json } from '../lib/http';
import { getStatus } from '../lib/usage';

export default async (req: Request) => {
  const h = readToken(req);
  if (!h) return json({ error: 'login' }, 401);
  return json({ status: await getStatus(h) });
};

export const config = { path: '/api/chat-status' };
