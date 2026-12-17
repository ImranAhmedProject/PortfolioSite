'use client';
import { useState } from 'react';
import { getAuthClient } from '@/lib/firebase/client';

const API = process.env.NEXT_PUBLIC_AI_API_URL;
const TASKS = { draft: 'আর্টিকেল ড্রাফট', outline: 'শিরোনাম ও আউটলাইন', grammar: 'ব্যাকরণ ঠিক করা', translate: 'অনুবাদ', summary: 'সারাংশ', seo: 'SEO পরামর্শ', message: 'মেসেজ বিশ্লেষণ' };

export default function AiPage() {
  const [task, setTask] = useState('draft');
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setNote('');
    try {
      const token = await getAuthClient().currentUser?.getIdToken();
      const r = await fetch(`${API}/api/admin/ai`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` }, body: JSON.stringify({ task, text }), signal: AbortSignal.timeout(60000) });
      const d = (await r.json()) as { result?: string; detail?: unknown };
      if (r.ok) setOut(d.result ?? '');
      else setNote(typeof d.detail === 'string' ? d.detail : 'অনুরোধটি গ্রহণ হয়নি। অন্তত ৩টি অক্ষর লিখুন।');
    } catch {
      setNote('AI সার্ভারে সংযোগ করা যাচ্ছে না।');
    }
    setBusy(false);
  }

  if (!API) return <p>AI চালু করতে NEXT_PUBLIC_AI_API_URL সেট করুন (backend/README.md দেখুন)।</p>;
  const box = { width: '100%', font: 'inherit', padding: '.7rem', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8 };
  return (
    <div style={{ display: 'grid', gap: '.8rem' }}>
      <h1>AI সহকারী</h1>
      <select style={box} value={task} onChange={(e) => setTask(e.target.value)}>{Object.entries(TASKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <textarea style={box} rows={8} maxLength={12000} placeholder="বিষয় বা লেখা দিন" value={text} onChange={(e) => setText(e.target.value)} />
      <button style={box} onClick={run} disabled={busy || text.trim().length < 3}>{busy ? 'তৈরি হচ্ছে…' : 'তৈরি করুন'}</button>
      {note && <p role="alert">{note}</p>}
      {out && <textarea style={box} rows={14} aria-label="ফলাফল" value={out} onChange={(e) => setOut(e.target.value)} />}
    </div>
  );
}
