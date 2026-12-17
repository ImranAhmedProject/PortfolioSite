'use client';
import { useState } from 'react';
import s from './Assistant.module.css';

const API = process.env.NEXT_PUBLIC_AI_API_URL;
type Msg = { me?: boolean; text: string; links?: { title: string; href: string }[] };

export function Assistant({ locale }: { locale: 'bn' | 'en' }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState(locale);
  const [log, setLog] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  if (!API) return null;
  const bn = lang === 'bn';
  const chips = bn ? ['প্রজেক্ট দেখাও', 'কী কী সার্ভিস আছে?', 'নতুন আর্টিকেল', 'যোগাযোগ করব কীভাবে?'] : ['Show projects', 'What services?', 'Latest articles', 'How to contact?'];

  async function send(message: string) {
    if (!message.trim() || busy) return;
    setLog((l) => [...l, { me: true, text: message }]);
    setText('');
    setBusy(true);
    try {
      const r = await fetch(`${API}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, locale: lang, path: location.pathname, history: log.filter((m) => m.me).slice(-4).map((m) => m.text) }), signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error();
      const d = (await r.json()) as { answer: string; links: Msg['links'] };
      setLog((l) => [...l, { text: d.answer, links: d.links }]);
    } catch {
      setLog((l) => [...l, { text: bn ? 'এখন উত্তর দেওয়া যাচ্ছে না। একটু পরে চেষ্টা করুন।' : 'Unavailable right now. Please try again shortly.' }]);
    }
    setBusy(false);
  }

  return (
    <div className={s.root} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {open && (
        <section className={s.panel} role="dialog" aria-label="AI assistant">
          <header><strong>{bn ? 'সহকারী' : 'Assistant'}</strong><button onClick={() => setLang(bn ? 'en' : 'bn')}>{bn ? 'English' : 'বাংলা'}</button></header>
          <div className={s.log} aria-live="polite">
            {log.length === 0 && chips.map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}
            {log.map((m, i) => <div key={i} className={m.me ? s.me : s.bot}>{m.text}{m.links?.map((x) => <a key={x.href} href={x.href}>{x.title}</a>)}</div>)}
            {busy && <div className={s.bot}>{bn ? 'লিখছে…' : 'Typing…'}</div>}
          </div>
          <div className={s.row}>
            <input autoFocus value={text} maxLength={500} aria-label={bn ? 'প্রশ্ন' : 'Question'} placeholder={bn ? 'প্রশ্ন লিখুন' : 'Ask a question'} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && send(text)} />
            <button onClick={() => send(text)} disabled={busy}>{bn ? 'পাঠান' : 'Send'}</button>
          </div>
        </section>
      )}
      <button className={s.fab} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : 'AI'}</button>
    </div>
  );
}
