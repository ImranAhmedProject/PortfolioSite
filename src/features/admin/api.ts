import { getAuthClient } from '@/lib/firebase/client';

export const API = process.env.NEXT_PUBLIC_AI_API_URL;
export const box = { font: 'inherit', padding: '.6rem', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, maxWidth: '100%' };
export const reason = (e: unknown) => (e instanceof Error ? e.message : 'ব্যর্থ হয়েছে।');

export async function call<T>(path: string, body?: BodyInit, type = 'application/json', method = 'POST'): Promise<T> {
  const token = await getAuthClient().currentUser?.getIdToken();
  const r = await fetch(`${API}/api/admin/${path}`, { method, headers: { 'Content-Type': type, Authorization: `Bearer ${token ?? ''}` }, body, signal: AbortSignal.timeout(120000) });
  const d = await r.json();
  if (!r.ok) throw new Error(typeof d.detail === 'string' ? d.detail : 'অনুরোধটি গ্রহণ হয়নি।');
  return d as T;
}
