'use client';
import { useState } from 'react';
import { call } from '@/features/admin/api';
import { uploadImage } from '@/features/admin/media';
import { getAuthClient } from '@/lib/firebase/client';
import { AiStatus, DuplicateCheck, ImageAlt } from '@/features/admin/AiTools';
import { Automation } from '@/features/admin/Automation';

const API = process.env.NEXT_PUBLIC_AI_API_URL;
type Audit = { pages: number; issues: { page: string; problem: string }[]; report: string };
type Img = { name: string; width: number; height: number; bytes: number; webpBytes: number; webp: string; avif: string; thumb: string };
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

export default function HealthPage() {
  const [audit, setAudit] = useState<Audit>();
  const [img, setImg] = useState<Img>();
  const [file, setFile] = useState<File>();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [action, setAction] = useState<'audit' | 'report' | null>(null);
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
      <input style={box} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} aria-label="ছবি বাছুন" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f);
            if (f) void run(async () => setImg({ ...(await call<Img>('image', f, f.type)), name: f.name.replace(/\.\w+$/, '') })); }} />
      {img && (
        <p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/webp;base64,${img.thumb}`} alt="অপটিমাইজ করা ছবির প্রিভিউ" style={{ display: 'block', maxWidth: 200 }} />
          {img.width}×{img.height}, {kb(img.bytes)} থেকে {kb(img.webpBytes)}। <a download="optimized.webp" href={`data:image/webp;base64,${img.webp}`}>WebP ডাউনলোড</a> {img.avif && <a download="optimized.avif" href={`data:image/avif;base64,${img.avif}`}>AVIF ডাউনলোড</a>}{' '}
          <button style={box} disabled={busy} onClick={() => run(async () => {
            const uid = getAuthClient().currentUser?.uid;
            if (!uid) throw new Error('আবার লগইন করুন।');
            const blob = await (await fetch(`data:image/webp;base64,${img.webp}`)).blob();
            await uploadImage(new File([blob], `${img.name}.webp`, { type: 'image/webp' }), uid);
            setNote('Media Library-তে সেভ হয়েছে।');
          })}>Media Library-তে সেভ</button>
        </p>
      )}

      {file && img && <><DuplicateCheck file={file} /><ImageAlt file={file} /></>}

      <h2>AI স্ট্যাটাস</h2>
      <AiStatus />

      <Automation />

      <h2>Admin সহকারী</h2>
      <textarea style={box} rows={3} maxLength={1000} value={question} placeholder="যেমন: কোন সমস্যাগুলো আগে ঠিক করব?" onChange={(e) => setQuestion(e.target.value)} />
      <button style={box} disabled={busy || question.trim().length < 3} onClick={() => run(async () => { const r = await call<{ result: string; action: 'audit' | 'report' | null }>('ask', JSON.stringify({ question })); setAnswer(r.result); setAction(r.action); })}>জিজ্ঞেস করুন</button>
      {answer && <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>}
      {action && (
        <button style={box} disabled={busy} onClick={() => {
          if (!window.confirm(action === 'audit' ? 'অডিট চালাবেন?' : 'রিপোর্ট এখনই চালাবেন? Email সেট থাকলে email যাবে।')) return;
          void run(async () => {
            if (action === 'audit') setAudit(await call<Audit>('audit'));
            else { await call('automation/report-now'); setNote('রিপোর্ট চালু করা হয়েছে।'); }
            setAction(null);
          });
        }}>{action === 'audit' ? 'প্রস্তাবিত কাজ: অডিট চালান' : 'প্রস্তাবিত কাজ: রিপোর্ট চালান'}</button>
      )}
    </div>
  );
}
