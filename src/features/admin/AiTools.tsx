'use client';
import { useState } from 'react';
import { box, call, reason } from './api';

type Usage = { configured: boolean; model: string; calls: number; limit: number; failed: number; tokens: number };
type Row = { id: string; subject: string; kind: string; priority: string; spam: boolean; language: string; summary: string; reply: string };

export function AiStatus() {
  const [text, setText] = useState('');
  const load = () => call<Usage>('usage', undefined, 'application/json', 'GET').then((u) => setText(u.configured ? `মডেল ${u.model}: আজ ${u.calls}/${u.limit} কল, ব্যর্থ ${u.failed}, টোকেন ${u.tokens}` : 'AI সেট করা নেই।')).catch((e) => setText(reason(e)));
  return (
    <>
      <button style={box} onClick={() => void load()}>AI ব্যবহার দেখুন</button>
      {text && <p role="status">{text}</p>}
    </>
  );
}

export function ImageAlt({ file }: { file: File }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try { setText((await call<{ result: string }>('image/alt', file, file.type)).result); } catch (e) { setText(reason(e)); }
    setBusy(false);
  }
  return (
    <>
      <button style={box} disabled={busy} onClick={run}>{busy ? 'দেখছে…' : 'AI দিয়ে alt ও ক্যাটাগরি'}</button>
      {text && <p style={{ whiteSpace: 'pre-wrap' }}>{text}</p>}
    </>
  );
}

export function MessageAnalysis() {
  const [rows, setRows] = useState<Row[]>();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setNote('');
    try { setRows((await call<{ items: Row[] }>('messages/analyze')).items); } catch (e) { setNote(reason(e)); }
    setBusy(false);
  }

  return (
    <section style={{ display: 'grid', gap: '.6rem' }}>
      <h2>অপঠিত মেসেজ বিশ্লেষণ</h2>
      <p>সর্বশেষ ১০টি অপঠিত মেসেজের বিষয় ও লেখা আপনার AI প্রদানকারীর কাছে যায়। নাম ও ইমেইল যায় না।</p>
      <button style={box} disabled={busy} onClick={run}>{busy ? 'বিশ্লেষণ চলছে…' : 'বিশ্লেষণ করুন'}</button>
      {note && <p role="alert">{note}</p>}
      {rows?.length === 0 && <p>অপঠিত মেসেজ নেই।</p>}
      {rows?.map((r) => (
        <article key={r.id} style={{ ...box, display: 'grid', gap: '.4rem' }}>
          <strong>{r.subject}</strong>
          <span>{r.kind}, অগ্রাধিকার {r.priority}, ভাষা {r.language}{r.spam ? ', স্প্যাম সম্ভাবনা' : ''}</span>
          <span>{r.summary}</span>
          <textarea style={box} rows={4} value={r.reply} aria-label="প্রস্তাবিত উত্তর" onChange={(e) => setRows(rows.map((x) => (x.id === r.id ? { ...x, reply: e.target.value } : x)))} />
          <button style={box} onClick={() => void navigator.clipboard.writeText(r.reply)}>উত্তর কপি</button>
        </article>
      ))}
    </section>
  );
}
