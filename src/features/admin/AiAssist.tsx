'use client';
import { useState } from 'react';
import { API, box, call, reason } from './api';

const TASKS = { rewrite: 'নতুন করে লেখো', grammar: 'ব্যাকরণ', tone: 'প্রফেশনাল টোন', expand: 'বড় করো', summary: 'সারাংশ ও excerpt', translate: 'অনুবাদ', title: 'শিরোনাম', outline: 'আউটলাইন', intro: 'ভূমিকা', conclusion: 'উপসংহার', draft: 'ড্রাফট', seo: 'SEO (meta, keyword)', alt: 'ছবির alt লেখা', message: 'মেসেজ বিশ্লেষণ' };

/** Available on every admin screen. Select text, open, run; nothing is saved or sent automatically. */
export function AiAssist() {
  const [open, setOpen] = useState(false);
  const [task, setTask] = useState('rewrite');
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState<{ el: HTMLTextAreaElement | HTMLInputElement; start: number; end: number } | null>(null);
  if (!API) return null;

  function toggle() {
    if (!open) {
      const el = document.activeElement;
      const field = el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement ? el : null;
      const start = field?.selectionStart ?? null;
      const end = field?.selectionEnd ?? start ?? 0;
      setTarget(field && start !== null ? { el: field, start, end } : null);
      const picked = field ? field.value.slice(start ?? 0, end) : String(window.getSelection() ?? '');
      if (picked.trim()) setText(picked);
    }
    setOpen(!open);
  }

  /** Writes into the field that had focus; the screen's own Save button still applies. */
  function insert() {
    if (!target?.el.isConnected) return;
    const next = target.el.value.slice(0, target.start) + out + target.el.value.slice(target.end);
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target.el), 'value')?.set?.call(target.el, next);
    target.el.dispatchEvent(new Event('input', { bubbles: true }));
    setOpen(false);
  }

  async function run() {
    setBusy(true);
    try { setOut((await call<{ result: string }>('ai', JSON.stringify({ task, text }))).result); } catch (e) { setOut(reason(e)); }
    setBusy(false);
  }

  return (
    <div style={{ position: 'fixed', right: '1rem', bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))', zIndex: 80, display: 'grid', justifyItems: 'end', gap: '.5rem' }} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {open && (
        <div role="dialog" aria-label="AI" style={{ ...box, width: 'min(24rem, calc(100vw - 2rem))', maxHeight: '75dvh', overflow: 'auto', display: 'grid', gap: '.5rem' }}>
          <select style={box} value={task} aria-label="কাজ" onChange={(e) => setTask(e.target.value)}>{Object.entries(TASKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <textarea style={box} rows={5} maxLength={12000} value={text} placeholder="লেখা দিন, বা পেজে সিলেক্ট করে AI চাপুন" onChange={(e) => setText(e.target.value)} />
          <button style={box} disabled={busy || text.trim().length < 3} onClick={run}>{busy ? 'তৈরি হচ্ছে…' : 'তৈরি করুন'}</button>
          {out && <><textarea style={box} rows={8} aria-label="ফলাফল" value={out} onChange={(e) => setOut(e.target.value)} /><button style={box} onClick={() => void navigator.clipboard.writeText(out)}>কপি</button>{target && <button style={box} onClick={insert}>ফিল্ডে বসান</button>}</>}
        </div>
      )}
      <button style={{ ...box, borderRadius: 999, width: '3.25rem', height: '3.25rem', background: 'var(--accent)', color: 'var(--accent-ink)' }} aria-expanded={open} onMouseDown={(e) => e.preventDefault()} onClick={toggle}>AI</button>
    </div>
  );
}
