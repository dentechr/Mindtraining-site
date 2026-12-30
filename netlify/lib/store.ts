// Opslag in Netlify Blobs. Er staat hier geen e-mailadres en geen gesprek in:
// alleen een versleutelde code per gebruiker en een dagteller.
import { getStore } from '@netlify/blobs';
import { optionalEnv } from './http';

interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
}

const g = globalThis as { __mtMemory?: Map<string, string> };
const memory = (g.__mtMemory ??= new Map<string, string>());
const memoryStore: KV = {
  async get<T>(key: string) { const v = memory.get(key); return v ? (JSON.parse(v) as T) : null; },
  async set(key, value) { memory.set(key, JSON.stringify(value)); },
  async del(key) { memory.delete(key); },
};

export function store(name: string): KV {
  // Alleen voor lokaal testen: MT_LOCAL_STORE=1 houdt alles in het geheugen
  if (optionalEnv('MT_LOCAL_STORE') === '1') {
    return {
      get: (k) => memoryStore.get(`${name}/${k}`),
      set: (k, v) => memoryStore.set(`${name}/${k}`, v),
      del: (k) => memoryStore.del(`${name}/${k}`),
    };
  }
  const s = getStore({ name, consistency: 'strong' });
  return {
    async get<T>(key: string) { return ((await s.get(key, { type: 'json' })) as T | null) ?? null; },
    async set(key, value) { await s.setJSON(key, value); },
    async del(key) { await s.delete(key); },
  };
}
