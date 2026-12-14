"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, useCallback } from "react";
import { Pencil, Trash2, LogOut, Plus } from "lucide-react";
import { getSupabase, BUCKET } from "@/lib/supabase";

const BATCHES = ["Batch 1", "Batch 2", "Batch 3", "Batch 4"];
const empty = { name: "", batch: "Batch 1", status: "Active" };

export default function Admin() {
  const sb = getSupabase();
  const [session, setSession] = useState(undefined);
  const [cred, setCred] = useState({ email: "", password: "" });
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [editId, setEditId] = useState(null);
  const [fb, setFb] = useState("all");
  const [fs, setFs] = useState("all");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await sb.from("members").select("*").order("created_at", { ascending: false });
    setMembers(data || []);
  }, [sb]);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [sb]);
  useEffect(() => { if (session) load(); }, [session, load]);

  const login = async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword(cred);
    setMsg(error ? error.message : "");
  };

  const pathOf = (url) => decodeURIComponent(url.split(`/${BUCKET}/`)[1] || "");
  const upload = async (f) => {
    const path = `${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error } = await sb.storage.from(BUCKET).upload(path, f, { contentType: f.type });
    if (error) throw error;
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      if (editId) {
        const old = members.find((m) => m.id === editId);
        const patch = { ...form };
        if (file) patch.photo_url = await upload(file);
        const { error } = await sb.from("members").update(patch).eq("id", editId);
        if (error) throw error;
        if (file && old) await sb.storage.from(BUCKET).remove([pathOf(old.photo_url)]);
      } else {
        if (!file) throw new Error("Foto wajib diupload.");
        const photo_url = await upload(file);
        const { error } = await sb.from("members").insert({ ...form, photo_url });
        if (error) throw error;
      }
      setForm(empty); setFile(null); setEditId(null);
      e.target.reset();
      await load();
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  };

  const del = async (m) => {
    if (!confirm(`Hapus ${m.name}?`)) return;
    await sb.storage.from(BUCKET).remove([pathOf(m.photo_url)]);
    await sb.from("members").delete().eq("id", m.id);
    load();
  };
  const edit = (m) => { setEditId(m.id); setForm({ name: m.name, batch: m.batch, status: m.status }); setFile(null); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const input = "w-full rounded-xl border border-pink-200 bg-white p-3 text-sm";

  if (session === undefined) return <p className="p-8 text-center text-gray-500">Loading…</p>;

  if (!session)
    return (
      <div className="mx-auto max-w-sm p-6">
        <form onSubmit={login} className="space-y-3 rounded-2xl bg-brand-soft p-6 shadow-md">
          <h1 className="text-center text-xl font-extrabold text-brand">Admin Login</h1>
          <input className={input} type="email" placeholder="Email" required value={cred.email} onChange={(e) => setCred({ ...cred, email: e.target.value })} />
          <input className={input} type="password" placeholder="Password" required value={cred.password} onChange={(e) => setCred({ ...cred, password: e.target.value })} />
          {msg && <p className="text-sm text-red-500">{msg}</p>}
          <button className="w-full rounded-xl bg-brand py-3 font-bold text-white hover:bg-brand-dark">Login</button>
        </form>
      </div>
    );

  const list = members.filter((m) => (fb === "all" || m.batch === fb) && (fs === "all" || m.status === fs));

  return (
    <div className="mx-auto max-w-2xl space-y-5 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-brand">Kelola OBI</h1>
        <button onClick={() => sb.auth.signOut()} className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-2 text-xs font-bold"><LogOut size={14} />Logout</button>
      </div>

      <form onSubmit={save} className="space-y-3 rounded-2xl bg-brand-soft p-4 shadow-md">
        <h2 className="font-bold">{editId ? "Edit Member" : "Tambah Member"}</h2>
        <input className={input} placeholder="Nama member" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="flex gap-2">
          <select className={input} value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })}>{BATCHES.map((b) => <option key={b}>{b}</option>)}</select>
          <select className={input} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Graduated</option></select>
        </div>
        <input className={input} type="file" accept="image/png, image/jpeg, image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        {editId && <p className="text-xs text-gray-500">Kosongkan foto jika tidak ingin mengganti.</p>}
        {msg && <p className="text-sm text-red-500">{msg}</p>}
        <div className="flex gap-2">
          <button disabled={busy} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-brand py-3 font-bold text-white disabled:opacity-50"><Plus size={16} />{busy ? "Menyimpan…" : "Simpan"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); setFile(null); }} className="rounded-xl bg-gray-200 px-4 font-bold">Batal</button>}
        </div>
      </form>

      <div className="flex gap-2">
        <select className={input} value={fb} onChange={(e) => setFb(e.target.value)}><option value="all">Semua Batch</option>{BATCHES.map((b) => <option key={b}>{b}</option>)}</select>
        <select className={input} value={fs} onChange={(e) => setFs(e.target.value)}><option value="all">Semua Status</option><option>Active</option><option>Graduated</option></select>
      </div>

      <ul className="space-y-2">
        {list.map((m) => (
          <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-md">
            <img src={m.photo_url} alt={m.name} className="h-14 w-14 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{m.name}</p>
              <p className="text-xs text-gray-500">{m.batch} · {m.status}</p>
            </div>
            <button onClick={() => edit(m)} className="rounded-full bg-mint p-2 text-mint-ink" aria-label="Edit"><Pencil size={16} /></button>
            <button onClick={() => del(m)} className="rounded-full bg-red-100 p-2 text-red-500" aria-label="Hapus"><Trash2 size={16} /></button>
          </li>
        ))}
        {!list.length && <p className="text-center text-sm text-gray-500">Belum ada member.</p>}
      </ul>
    </div>
  );
}
