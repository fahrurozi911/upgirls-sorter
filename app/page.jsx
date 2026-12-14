"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Undo2, Download, EyeOff, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import { BattleCard, StatusBadge } from "@/components/MemberCard";
import { getSupabase } from "@/lib/supabase";
import { initSort, choose, progress, shuffle } from "@/lib/sorter";

const BATCHES = ["Batch 1", "Batch 2", "Batch 3", "Batch 4"];
const STATUS = { all: "All Member", Active: "Active Member Only", Graduated: "Graduated Member Only" };
const CACHE_KEY = "obi-sorter-v1";

// Replay seluruh pilihan dari urutan awal -> state selalu bisa dipulihkan dari data kecil.
function rebuild(order, choices) {
  let s = initSort(order, true);
  for (const c of choices) {
    if (s.done) break;
    s = choose(s, c);
  }
  return s;
}

function ResultItem({ m, i, big, off, onToggle }) {
  const pic = big ? "h-12 w-12" : "h-9 w-9";
  return (
    <div onClick={onToggle} className="relative flex cursor-pointer items-center gap-2 rounded-xl bg-brand-soft p-2 shadow-md">
      <span className="absolute -left-1 -top-1 z-10 grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
      <div className={`relative shrink-0 overflow-hidden rounded-full ${pic}`}>
        <img src={m.photo_url} alt={off ? "hidden" : m.name} crossOrigin="anonymous" className="h-full w-full object-cover" style={off ? { filter: "blur(10px) brightness(0.2)" } : undefined} />
        {off && <EyeOff className="absolute inset-0 m-auto text-white" size={14} />}
      </div>
      <div className="min-w-0 leading-tight">
        <p className={`truncate font-bold ${big ? "text-sm" : "text-xs"}`}>{off ? "••••••••" : m.name}</p>
        <div className="mt-0.5 flex items-center gap-1">
          <span className="text-[10px] text-gray-500">{m.batch}</span>
          <StatusBadge status={m.status} />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [members, setMembers] = useState([]);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("all");
  const [batches, setBatches] = useState(BATCHES);
  const [msg, setMsg] = useState("");
  const [run, setRun] = useState(null); // { order: [ids], choices: [] }
  const [hidden, setHidden] = useState({});
  const shotRef = useRef(null);

  // Ambil member, lalu pulihkan progres dari cache browser.
  useEffect(() => {
    getSupabase().from("members").select("*").then(({ data }) => {
      const list = data || [];
      setMembers(list);
      try {
        const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
        if (c) {
          if (c.status) setStatus(c.status);
          if (Array.isArray(c.batches)) setBatches(c.batches);
          if (c.hidden) setHidden(c.hidden);
          const ids = new Set(list.map((m) => m.id));
          if (c.run && c.run.order.every((id) => ids.has(id))) setRun(c.run);
        }
      } catch {}
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ status, batches, run, hidden })); } catch {}
  }, [ready, status, batches, run, hidden]);

  const st = useMemo(() => {
    if (!run) return null;
    const byId = Object.fromEntries(members.map((m) => [m.id, m]));
    return rebuild(run.order.map((id) => byId[id]), run.choices);
  }, [run, members]);

  const phase = !run || !st ? "setup" : st.done ? "results" : "sorting";
  const filtered = members.filter((m) => batches.includes(m.batch) && (status === "all" || m.status === status));
  const toggleBatch = (b) => setBatches((p) => (p.includes(b) ? p.filter((x) => x !== b) : [...p, b]));

  const start = () => {
    if (filtered.length < 2) return setMsg("Member sesuai filter kurang dari 2. Coba ubah filter ya!");
    setMsg(""); setHidden({});
    setRun({ order: shuffle(filtered).map((m) => m.id), choices: [] });
  };
  const pick = (side) => setRun((r) => ({ ...r, choices: [...r.choices, side] }));
  const undo = () => setRun((r) => (r.choices.length ? { ...r, choices: r.choices.slice(0, -1) } : r));
  const reset = () => { setRun(null); setHidden({}); };

  const download = async () => {
    if (!shotRef.current) return;
    const url = await toPng(shotRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: "#ffffff" });
    const a = document.createElement("a");
    a.download = "obi-sorter-top10.png"; a.href = url; a.click();
  };

  const top = st?.done ? st.result.slice(0, 10) : [];
  const item = (m, i, big) => (
    <ResultItem key={m.id} m={m} i={i} big={big} off={hidden[m.id]} onToggle={() => setHidden((h) => ({ ...h, [m.id]: !h[m.id] }))} />
  );

  if (!ready) return <div className="mx-auto max-w-2xl"><Header /><p className="p-8 text-center text-gray-400">Loading…</p></div>;

  return (
    <div className="mx-auto min-h-screen max-w-2xl">
      <Header />
      <main className={phase === "results" ? "p-3" : "p-4"}>
        {phase === "setup" && (
          <section className="space-y-5 rounded-2xl bg-brand-soft p-5 shadow-md">
            <p className="text-center text-sm text-gray-600">fanmade UPGIRLS website to sort your favorite OBI</p>
            <label className="block text-sm font-semibold">Member Status
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-pink-200 bg-white p-3">
                {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-semibold">
                <span>Batch</span>
                <button onClick={() => setBatches(batches.length === BATCHES.length ? [] : BATCHES)}
                  className={`relative h-6 w-11 rounded-full transition ${batches.length === BATCHES.length ? "bg-brand" : "bg-gray-300"}`} aria-label="All Batch">
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${batches.length === BATCHES.length ? "left-5" : "left-0.5"}`} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {BATCHES.map((b) => (
                  <button key={b} onClick={() => toggleBatch(b)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold ${batches.includes(b) ? "border-brand bg-brand text-white" : "border-pink-200 bg-white text-gray-600"}`}>{b}</button>
                ))}
              </div>
            </div>
            {msg && <p className="rounded-xl bg-white p-3 text-center text-sm text-brand-dark">{msg}</p>}
            <button onClick={start} className="w-full rounded-2xl bg-brand py-4 text-lg font-extrabold text-white shadow-md hover:bg-brand-dark">START SORTING!</button>
          </section>
        )}

        {phase === "sorting" && (
          <section className="space-y-4">
            <h2 className="text-center text-lg font-extrabold text-brand">PICK YOUR FAVORITE MEMBER</h2>
            <div className="flex items-center gap-2">
              <BattleCard m={st.a[0]} onPick={() => pick("left")} />
              <span className="font-extrabold text-gray-400">OR</span>
              <BattleCard m={st.b[0]} onPick={() => pick("right")} />
            </div>
            <div className="flex gap-2">
              <button onClick={() => pick("tie")} className="flex-1 rounded-xl border-2 border-brand py-3 font-bold text-brand">TIE!</button>
              <button onClick={undo} disabled={!run.choices.length} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-gray-100 py-3 font-bold text-gray-600 disabled:opacity-40"><Undo2 size={16} />UNDO</button>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-gray-500">SORT PROGRESS {progress(st)}%</p>
              <div className="h-3 overflow-hidden rounded-full bg-pink-100"><div className="h-full bg-brand transition-all" style={{ width: `${progress(st)}%` }} /></div>
            </div>
            <div className="flex flex-wrap gap-1 text-[10px] font-semibold">
              <span className="rounded-full bg-mint px-2 py-0.5 text-mint-ink">{STATUS[status]}</span>
              {batches.map((b) => <span key={b} className="rounded-full bg-brand-soft px-2 py-0.5 text-brand">{b}</span>)}
            </div>
            <button onClick={reset} className="mx-auto block text-xs text-gray-400 underline">Batalkan & mulai ulang</button>
          </section>
        )}

        {phase === "results" && (
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-brand">YOUR RESULTS!</h2>
              <div className="flex gap-1">
                <button onClick={undo} className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-bold text-gray-600"><Undo2 size={12} />UNDO</button>
                <button onClick={reset} className="flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-[10px] font-bold text-white"><RotateCcw size={12} />START A NEW SORTER</button>
              </div>
            </div>
            <div ref={shotRef} className="space-y-2 bg-white p-2">
              <p className="text-center text-base font-extrabold text-brand">OBI SORTER · TOP 10</p>
              <div className="space-y-2">{top.slice(0, 3).map((m, i) => item(m, i, true))}</div>
              <div className="grid grid-cols-2 gap-2">{top.slice(3).map((m, i) => item(m, i + 3, false))}</div>
            </div>
            <button onClick={download} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-3 text-sm font-extrabold text-white hover:bg-brand-dark"><Download size={16} />DOWNLOAD RESULT IMAGE</button>
            <p className="text-center text-[10px] text-gray-400">Ketuk kartu untuk menyensor / membuka sensor.</p>
          </section>
        )}
      </main>
    </div>
  );
}
