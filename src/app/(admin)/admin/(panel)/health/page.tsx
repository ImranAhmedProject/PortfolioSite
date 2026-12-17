'use client';
import { useState } from 'react';
import { getAuthClient } from '@/lib/firebase/client';

const API = process.env.NEXT_PUBLIC_AI_API_URL;
type Audit = { pages: number; issues: { page: string; problem: string }[]; report: string };
type Img = { width: number; height: number; bytes: number; webpBytes: number; webp: string; thumb: string };
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

async function call<T>(path: string, body?: BodyInit, type = 'application/json'): Promise<T> {
  const token = await getAuthClient().currentUser?.getIdToken();
  const r = await fetch(`${API}/api/admin/${path}`, { method: 'POST', headers: { 'Content-Type': type, Authorization: `Bearer ${token ?? ''}` }, body, signal: AbortSignal.timeout(120000) });
  const d = await r.json();
  if (!r.ok) throw new Error(typeof d.detail === 'string' ? d.detail : 'অনুরোধটি গ্রহণ হয়নি।');
  return d as T;
}

export default function HealthPage() {
  const [audit, setAudit] = useState<Audit>();
  const [img, setImg] = useState<Img>();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(job: () => Promise<void>) {
    setBusy(true);
    setNote('');
    try { await job(); } catch (e) { setNote(e instanceof Error ? e.message : 'ব্যর্থ হয়েছে।'); }
    setBusy(false);
  }

  if (!API) return <p>চালু করতে NEXT_PUBLIC_AI_API_URL সেট করুন (backend/README.md দেখুন)।</p>;
  const box = { font: 'inherit', padding: '.7rem', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, maxWidth: '100%' };
  return (
    <div style={{ display: 'grid', gap: '.8rem' }}>
      <h1>সাইট হেলথ ও টুলস</h1>
      {(busy || note) && <p role="status">{busy ? 'কাজ চলছে…' : note}</p>}

      <h2>SEO ও লিংক অডিট</h2>
      <button style={box} disabled={busy} onClick={() => run(async () => setAudit(await call<Audit>('audit')))}>অডিট চালান</button>
      {audit && (
        <>
          <p>{audit.pages}টি পেজ, {audit.issues.length}টি সমস্যা। <a download="site-report.md" href={`data:text/markdown;charset=utf-8,${encodeURIComponent(audit.report)}`}>রিপোর্ট ডাউনলোড</a></p>
          <ul>{audit.issues.map((i, n) => <li key={n} style={{ overflowWrap: 'anywhere' }}><code>{i.page}</code> {i.problem}</li>)}</ul>
        </>
      )}

      <h2>ছবি অপটিমাইজ (WebP)</h2>
      <input style={box} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} aria-label="ছবি বাছুন" onChange={(e) => { const f = e.target.files?.[0]; if (f) void run(async () => setImg(await call<Img>('image', f, f.type))); }} />
      {img && (
        <p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/webp;base64,${img.thumb}`} alt="অপটিমাইজ করা ছবির প্রিভিউ" style={{ display: 'block', maxWidth: 200 }} />
          {img.width}×{img.height}, {kb(img.bytes)} থেকে {kb(img.webpBytes)}। <a download="optimized.webp" href={`data:image/webp;base64,${img.webp}`}>ডাউনলোড</a>
        </p>
      )}

      <h2>Admin সহকারী</h2>
      <textarea style={box} rows={3} maxLength={1000} value={question} placeholder="যেমন: কোন সমস্যাগুলো আগে ঠিক করব?" onChange={(e) => setQuestion(e.target.value)} />
      <button style={box} disabled={busy || question.trim().length < 3} onClick={() => run(async () => setAnswer((await call<{ result: string }>('ask', JSON.stringify({ question }))).result))}>জিজ্ঞেস করুন</button>
      {answer && <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>}
    </div>
  );
}
