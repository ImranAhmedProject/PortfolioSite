'use client';
import { useEffect, useRef, useState } from 'react';
import s from './Assistant.module.css';

const API = process.env.NEXT_PUBLIC_AI_API_URL;
type Msg = { me?: boolean; text: string; links?: { title: string; href: string }[] };

export function Assistant({ locale }: { locale: 'bn' | 'en' }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState(locale);
  const [log, setLog] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const fab = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [log, busy, open]);

  if (!API) return null;
  const bn = lang === 'bn';
  const chips = bn ? ['প্রজেক্ট দেখাও', 'কী কী সার্ভিস আছে?', 'নতুন আর্টিকেল', 'যোগাযোগ করব কীভাবে?'] : ['Show projects', 'What services?', 'Latest articles', 'How to contact?'];

  function close() {
    setOpen(false);
    fab.current?.focus();
  }

  async function send(message: string) {
    if (!message.trim() || busy) return;
    const history = log.filter((m) => m.me).slice(-4).map((m) => m.text);
    setLog((l) => [...l, { me: true, text: message }]);
    setText('');
    setBusy(true);
    let reply: Msg = { text: bn ? 'এখন উত্তর দেওয়া যাচ্ছে না। একটু পরে চেষ্টা করুন।' : 'Unavailable right now. Please try again shortly.' };
    try {
      const r = await fetch(`${API}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, locale: lang, path: location.pathname, history }), signal: AbortSignal.timeout(60000) });
      if (r.status === 429) reply = { text: bn ? 'অনেক প্রশ্ন হয়ে গেছে। এক মিনিট পর আবার চেষ্টা করুন।' : 'Too many questions. Please try again in a minute.' };
      else if (r.ok) {
        const d = (await r.json()) as { answer: string; links: Msg['links'] };
        reply = { text: d.answer, links: d.links };
      }
    } catch {
      // keeps the friendly default message
    }
    setLog((l) => [...l, reply]);
    setBusy(false);
  }

  return (
    <div className={s.root} onKeyDown={(e) => e.key === 'Escape' && open && close()}>
      {open && (
        <section className={s.panel} role="dialog" aria-label={bn ? 'এআই সহকারী' : 'AI assistant'}>
          <header className={s.head}>
            <strong>{bn ? 'সহকারী' : 'Assistant'}</strong>
            <span>
              {log.length > 0 && <button onClick={() => setLog([])}>{bn ? 'নতুন চ্যাট' : 'New chat'}</button>}
              <button lang={bn ? 'en' : 'bn'} onClick={() => setLang(bn ? 'en' : 'bn')}>{bn ? 'English' : 'বাংলা'}</button>
            </span>
          </header>
          <div className={s.log} ref={scroller} aria-live="polite">
            {log.length === 0 && (
              <>
                <p className={s.hello}>{bn ? 'প্রজেক্ট, সার্ভিস আর আর্টিকেল নিয়ে প্রশ্ন করুন। এটি এআই, তাই উত্তর ভুল হতে পারে।' : 'Ask about projects, services and articles. This is an AI, so answers can be wrong.'}</p>
                {chips.map((c) => <button key={c} className={s.chip} onClick={() => send(c)}>{c}</button>)}
              </>
            )}
            {log.map((m, i) => <div key={i} className={m.me ? s.me : s.bot}>{m.text}{m.links?.map((x) => <a key={x.href} href={x.href}>{x.title}</a>)}</div>)}
            {busy && <div className={s.bot} role="status" aria-label={bn ? 'লিখছে' : 'Typing'}><span className={s.dots}><i /><i /><i /></span></div>}
          </div>
          <div className={s.row}>
            <input autoFocus value={text} maxLength={500} aria-label={bn ? 'প্রশ্ন' : 'Question'} placeholder={bn ? 'প্রশ্ন লিখুন' : 'Ask a question'} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && send(text)} />
            <button onClick={() => send(text)} disabled={busy}>{bn ? 'পাঠান' : 'Send'}</button>
          </div>
        </section>
      )}
      <button ref={fab} className={s.fab} aria-expanded={open} aria-label={open ? (bn ? 'সহকারী বন্ধ করুন' : 'Close assistant') : (bn ? 'এআই সহকারী খুলুন' : 'Open AI assistant')} onClick={() => (open ? close() : setOpen(true))}>{open ? '✕' : 'AI'}</button>
    </div>
  );
}
