'use client';
import { useState } from 'react';
import { box, call, reason } from './api';

type Jobs = { workflows: { id: number; name: string; state: string }[]; runs: { id: number; name: string; status: string; conclusion: string | null; created_at: string; html_url: string }[] };
const KINDS = { daily: 'দৈনিক', weekly: 'সাপ্তাহিক', monthly: 'মাসিক' } as const;

export function Automation() {
  const [jobs, setJobs] = useState<Jobs>();
  const [kinds, setKinds] = useState<string[]>([]);
  const [note, setNote] = useState('');

  async function load() {
    try { setJobs(await call<Jobs>('automation', undefined, 'application/json', 'GET')); } catch (e) { setNote(reason(e)); return; }
    call<{ kinds: string[] }>('automation/schedule', undefined, 'application/json', 'GET').then((s) => setKinds(s.kinds)).catch(() => setNote('সময়সূচি পড়া যায়নি: রেপোতে site-report.yml আছে কিনা দেখুন।'));
  }

  async function act(action: 'enable' | 'disable' | 'run' | 'retry', id: number, label: string) {
    if (!window.confirm(`${label}?`)) return;
    try { await call('automation', JSON.stringify({ action, id })); setNote('অনুরোধ পাঠানো হয়েছে।'); await load(); } catch (e) { setNote(reason(e)); }
  }

  async function saveSchedule() {
    if (!kinds.length || !window.confirm('সময়সূচি বদলালে GitHub রেপোতে একটি কমিট হবে। চালিয়ে যাবেন?')) return;
    try { setKinds((await call<{ kinds: string[] }>('automation/schedule', JSON.stringify({ kinds }))).kinds); setNote('সময়সূচি বদলানো হয়েছে।'); } catch (e) { setNote(reason(e)); }
  }

  return (
    <>
      <h2>অটোমেশন</h2>
      <button style={box} onClick={() => void load()}>জব ও ইতিহাস দেখুন</button>
      {note && <p role="status">{note}</p>}
      {jobs?.workflows.map((w) => (
        <p key={w.id}>{w.name} ({w.state}) <button style={box} onClick={() => act('run', w.id, `${w.name} চালাবেন`)}>চালান</button> <button style={box} onClick={() => act(w.state === 'active' ? 'disable' : 'enable', w.id, `${w.name} বদলাবেন`)}>{w.state === 'active' ? 'বন্ধ' : 'চালু'}</button></p>
      ))}
      {jobs && (
        <fieldset style={{ ...box, display: 'grid', gap: '.4rem' }}>
          <legend>রিপোর্টের সময়সূচি</legend>
          {(Object.keys(KINDS) as (keyof typeof KINDS)[]).map((k) => (
            <label key={k}><input type="checkbox" checked={kinds.includes(k)} onChange={(e) => setKinds(e.target.checked ? [...kinds, k] : kinds.filter((x) => x !== k))} /> {KINDS[k]}</label>
          ))}
          <button style={box} disabled={!kinds.length} onClick={saveSchedule}>সময়সূচি সেভ করুন</button>
        </fieldset>
      )}
      <ul>{jobs?.runs.map((r) => <li key={r.id}><a href={r.html_url} target="_blank" rel="noreferrer">{r.name}</a> {r.conclusion ?? r.status}, {new Date(r.created_at).toLocaleString('bn-BD')} {r.conclusion === 'failure' && <button style={box} onClick={() => act('retry', r.id, 'আবার চালাবেন')}>Retry</button>}</li>)}</ul>
    </>
  );
}
