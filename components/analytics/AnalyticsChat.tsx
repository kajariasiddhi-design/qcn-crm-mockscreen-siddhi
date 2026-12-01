import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import {
  CURRENT_AM,
  Role,
  amLeaderboard,
  change,
  enteringPeak,
  fmtCr,
  fmtMetric,
  metricPrev,
  metricValue,
  pct,
  screensFor,
  signedPct,
  targetSeries,
} from '../data/analytics';

interface Answer {
  text: string;
  bullets?: string[];
  source: string;
}
interface Message {
  from: 'user' | 'bot';
  text: string;
  bullets?: string[];
  source?: string;
}

const seasonAnswer = (): Answer => {
  const up = enteringPeak(2);
  return {
    text: up.length ? 'These categories move into their peak ad-spend season in the next two months:' : 'No category starts its peak season in the next two months.',
    bullets: up.map((u) => `${u.category}: peak from ${u.month} (index ${u.index})`),
    source: 'Seasonality index by category',
  };
};

const QUESTIONS: Record<Role, { q: string; answer: () => Answer }[]> = {
  AM: [
    {
      q: 'How am I tracking against my target?',
      answer: () => {
        const me = amLeaderboard().find((a) => a.name === CURRENT_AM)!;
        const q2 = targetSeries(CURRENT_AM, 'Quarter')[1];
        return {
          text: `You have achieved ${fmtCr(me.achievement)} so far this financial year, which is ${pct(me.attainment, 1)} of the target for the days elapsed. That is ${signedPct(me.vsLastYear, 1)} against the same period last year.`,
          bullets: [`Last quarter (Q2): ${fmtCr(q2.achievement ?? 0)} against a target of ${fmtCr(q2.target)} (${pct(q2.attainment ?? 0, 1)})`],
          source: 'Target vs. achievement',
        };
      },
    },
    {
      q: 'Which of my screens have the lowest utilisation?',
      answer: () => {
        const rows = [...screensFor('AM')].sort((a, b) => a.util - b.util).slice(0, 5);
        return {
          text: 'These are your five least utilised screens this financial year:',
          bullets: rows.map((r) => `${r.theatre}, ${r.screen} (${r.city}): ${pct(r.util, 1)} utilised, ${signedPct(change(r.util, r.utilLy))} vs. last year`),
          source: 'Screen metrics',
        };
      },
    },
    { q: 'Which categories are about to enter peak season?', answer: seasonAnswer },
  ],
  RSM: [
    {
      q: 'Which AM is furthest from target?',
      answer: () => {
        const rows = amLeaderboard();
        const last = rows[rows.length - 1];
        return {
          text: `${last.name} is furthest behind, at ${pct(last.attainment, 1)} of the target for the days elapsed (${fmtCr(last.achievement)} achieved), and ${signedPct(last.vsLastYear, 1)} against last year.`,
          bullets: rows.map((r) => `${r.name}: ${pct(r.attainment, 1)}`),
          source: 'Attainment by account manager',
        };
      },
    },
    {
      q: 'Which screens lost the most effective rate vs. last year?',
      answer: () => {
        const rows = [...screensFor('RSM')].sort((a, b) => change(a.er, a.erLy) - change(b.er, b.erLy)).slice(0, 5);
        return {
          text: 'These five screens in the region saw the biggest fall in effective rate:',
          bullets: rows.map((r) => `${r.theatre}, ${r.screen} (${r.city}): ${fmtMetric(metricPrev(r, 'Effective rate'), 'Effective rate')} to ${fmtMetric(metricValue(r, 'Effective rate'), 'Effective rate')} (${signedPct(change(r.er, r.erLy))})`),
          source: 'Screen metrics',
        };
      },
    },
    { q: 'Which categories are about to enter peak season?', answer: seasonAnswer },
  ],
};

const AnalyticsChat: React.FC<{ role: Role }> = ({ role }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  const reply = (userText: string, answer: Answer) => {
    setMessages((m) => [...m, { from: 'user', text: userText }]);
    setBusy(true);
    window.setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', ...answer }]);
      setBusy(false);
    }, 700);
  };

  const submit = () => {
    const t = draft.trim();
    if (!t || busy) return;
    setDraft('');
    reply(t, {
      text: 'In the live version I would answer this from your CRM and ERP data. For this preview, try one of the suggested questions.',
      source: 'Preview',
    });
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-6 z-40 w-[400px] max-w-[calc(100vw-3rem)] h-[560px] max-h-[calc(100vh-8rem)] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 bg-blue-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles size={18} />
              <div>
                <p className="text-sm font-black leading-tight">Ask your data</p>
                <p className="text-xs text-blue-100 font-medium">Questions the dashboards don't cover</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-blue-500"><X size={16} /></button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.length === 0 && (
              <p className="text-sm text-slate-700 font-medium">Ask a question about your sales, screens or advertisers. Pick one of these to see how it works:</p>
            )}
            {messages.map((m, i) =>
              m.from === 'user' ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[85%] bg-blue-600 text-white text-sm font-medium px-3.5 py-2 rounded-2xl rounded-br-md">{m.text}</p>
                </div>
              ) : (
                <div key={i} className="max-w-[92%] bg-white border border-slate-200 rounded-2xl rounded-bl-md px-3.5 py-3 text-sm text-slate-800 font-medium space-y-2">
                  <p>{m.text}</p>
                  {m.bullets && (
                    <ul className="space-y-1.5">
                      {m.bullets.map((b) => (
                        <li key={b} className="flex gap-2"><span className="text-blue-600">•</span><span>{b}</span></li>
                      ))}
                    </ul>
                  )}
                  {m.source && <p className="text-xs text-slate-500 font-semibold pt-1 border-t border-slate-100">Source: {m.source}</p>}
                </div>
              ),
            )}
            {busy && <p className="text-sm text-slate-600 font-medium">Looking through your data...</p>}
            <div ref={endRef} />
          </div>

          <div className="p-3 border-t border-slate-100 bg-white space-y-2">
            <div className="flex flex-col gap-1.5">
              {QUESTIONS[role].map((s) => (
                <button
                  key={s.q}
                  disabled={busy}
                  onClick={() => reply(s.q, s.answer())}
                  className="text-left text-sm font-semibold text-blue-700 px-3 py-2 rounded-xl border border-blue-100 bg-blue-50/50 hover:bg-blue-50 disabled:opacity-50"
                >
                  {s.q}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="Type your question"
                className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button onClick={submit} className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700"><Send size={16} /></button>
            </div>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        title="Ask your data"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-blue-600 text-white shadow-xl hover:bg-blue-700 flex items-center justify-center transition-colors"
      >
        {open ? <X size={22} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
};

export default AnalyticsChat;
