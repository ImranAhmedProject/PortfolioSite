'use client';
import { useState } from 'react';
import { API, box, call, reason } from '@/features/admin/api';
import { MessageAnalysis } from '@/features/admin/AiTools';

type Data = { published: number; drafts: number; views: number; unread: number; top: string[]; fixes: string[]; links: string[]; similar: string[]; emptyCategories: string[]; projects: { published: number; drafts: number; featured: number }; projectFixes: string[]; postsByMonth: Record<string, number>; messagesByMonth: Record<string, number>; messagesByLocale: Record<string, number>; advice?: string };
const pairs = (o: Record<string, number>) => Object.entries(o).map(([k, v]) => `${k}: ${v}`);
/** Quotes the value and stops spreadsheet formula injection. */
const cell = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;

export default function InsightsPage() {
  const [data, setData] = useState<Data>();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function load(advise: boolean) {
    setBusy(true);
    setNote('');
    try { setData(await call<Data>(`insights?advise=${advise}`, undefined, 'application/json', 'GET')); } catch (e) { setNote(reason(e)); }
    setBusy(false);
  }

  if (!API) return <p>চালু করতে NEXT_PUBLIC_AI_API_URL সেট করুন।</p>;
  const lists: [string, string[]][] = data ? [['জনপ্রিয় পোস্ট', data.top], ['মাসভিত্তিক পোস্ট', pairs(data.postsByMonth)], ['মাসভিত্তিক মেসেজ', pairs(data.messagesByMonth)], ['ভাষা অনুযায়ী মেসেজ', pairs(data.messagesByLocale)], ['উন্নতি দরকার', data.fixes], ['ইন্টারনাল লিংক পরামর্শ', data.links], ['একই ধরনের মেসেজ', data.similar], ['খালি ক্যাটাগরি', data.emptyCategories], ['প্রজেক্টের ঘাটতি', data.projectFixes]] : [];
  const csv = `\uFEFF${lists.flatMap(([head, items]) => items.map((i) => `${cell(head)},${cell(i)}`)).join('\n')}`;

  return (
    <div style={{ display: 'grid', gap: '.8rem' }}>
      <h1>ইনসাইট</h1>
      <button style={box} disabled={busy} onClick={() => load(false)}>রিপোর্ট তৈরি করুন</button>
      <button style={box} disabled={busy} onClick={() => load(true)}>AI পরামর্শসহ</button>
      {(busy || note) && <p role="status">{busy ? 'হিসাব চলছে…' : note}</p>}
      <MessageAnalysis />
      {data && (
        <>
          <p>প্রকাশিত {data.published}, ড্রাফট {data.drafts}, মোট ভিউ {data.views}, না-পড়া মেসেজ {data.unread}, প্রজেক্ট {data.projects.published} (ফিচার্ড {data.projects.featured})</p>
          <a download="insights.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>CSV ডাউনলোড</a>
          {data.advice && <p style={{ whiteSpace: 'pre-wrap' }}>{data.advice}</p>}
          {lists.map(([head, items]) => <section key={head}><h2>{head}</h2>{items.length ? <ul>{items.map((i, n) => <li key={n}>{i}</li>)}</ul> : <p>কিছু নেই।</p>}</section>)}
        </>
      )}
    </div>
  );
}
