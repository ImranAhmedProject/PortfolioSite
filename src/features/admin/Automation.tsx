'use client';
import { useState } from 'react';
import { box, call, reason } from './api';

type Jobs = { workflows: { id: number; name: string; state: string }[]; runs: { id: number; name: string; status: string; conclusion: string | null; created_at: string; html_url: string }[] };

export function Automation() {
  const [jobs, setJobs] = useState<Jobs>();
  const [note, setNote] = useState('');
  const load = () => call<Jobs>('automation', undefined, 'application/json', 'GET').then(setJobs).catch((e) => setNote(reason(e)));

  async function act(action: 'enable' | 'disable' | 'run' | 'retry', id: number, label: string) {
    if (!window.confirm(`${label}?`)) return;
    try { await call('automation', JSON.stringify({ action, id })); setNote('অনুরোধ পাঠানো হয়েছে।'); await load(); } catch (e) { setNote(reason(e)); }
  }

  return (
    <>
      <h2>অটোমেশন</h2>
      <button style={box} onClick={() => void load()}>জব ও ইতিহাস দেখুন</button>
      {note && <p role="status">{note}</p>}
      {jobs?.workflows.map((w) => (
        <p key={w.id}>{w.name} ({w.state}) <button style={box} onClick={() => act('run', w.id, `${w.name} চালাবেন`)}>চালান</button> <button style={box} onClick={() => act(w.state === 'active' ? 'disable' : 'enable', w.id, `${w.name} বদলাবেন`)}>{w.state === 'active' ? 'বন্ধ' : 'চালু'}</button></p>
      ))}
      <ul>{jobs?.runs.map((r) => <li key={r.id}><a href={r.html_url} target="_blank" rel="noreferrer">{r.name}</a> {r.conclusion ?? r.status}, {new Date(r.created_at).toLocaleString('bn-BD')} {r.conclusion === 'failure' && <button style={box} onClick={() => act('retry', r.id, 'আবার চালাবেন')}>Retry</button>}</li>)}</ul>
    </>
  );
}
