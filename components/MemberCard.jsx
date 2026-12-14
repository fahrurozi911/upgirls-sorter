/* eslint-disable @next/next/no-img-element */
export function StatusBadge({ status }) {
  const active = status === "Active";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-mint text-mint-ink" : "bg-gray-200 text-gray-600"}`}>
      {active ? "ACTIVE" : "GRADUATED"}
    </span>
  );
}

export function BattleCard({ m, onPick }) {
  return (
    <button onClick={onPick} className="relative flex-1 overflow-hidden rounded-2xl bg-brand-soft text-left shadow-md transition active:scale-95">
      <span className="absolute left-2 top-2 z-10 rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-mint-ink">{m.batch}</span>
      <img src={m.photo_url} alt={m.name} crossOrigin="anonymous" className="aspect-[3/4] w-full object-cover" />
      <div className="space-y-1 p-3">
        <p className="truncate text-sm font-bold">{m.name}</p>
        <StatusBadge status={m.status} />
      </div>
    </button>
  );
}
