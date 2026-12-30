export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

export const env = (name: string): string => {
  const v = (globalThis as { Netlify?: { env: { get: (n: string) => string | undefined } } }).Netlify?.env.get(name) ?? process.env[name];
  if (!v) throw new Error(`Omgevingsvariabele ontbreekt: ${name}`);
  return v;
};

export const optionalEnv = (name: string): string | undefined =>
  (globalThis as { Netlify?: { env: { get: (n: string) => string | undefined } } }).Netlify?.env.get(name) ?? process.env[name];

export async function readJson<T>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export const langOf = (v: unknown) => (v === 'en' ? 'en' : 'nl') as 'nl' | 'en';
