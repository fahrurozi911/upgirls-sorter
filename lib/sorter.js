// Merge sort interaktif (state murni, aman untuk UNDO). Hasil selalu urutan total 1..N.
const key = (x, y) => (x < y ? `${x}|${y}` : `${y}|${x}`);

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function initSort(members, keepOrder = false) {
  return normalize({
    queue: (keepOrder ? members : shuffle(members)).map((m) => [m]),
    next: [], a: null, b: null, out: [], dec: {}, cmp: 0, done: false, result: [],
    total: Math.max(1, members.length * Math.ceil(Math.log2(members.length))),
  });
}

function normalize(st) {
  const s = { ...st };
  for (;;) {
    if (s.a && s.b) {
      if (!s.a.length || !s.b.length) {
        s.next = [...s.next, [...s.out, ...s.a, ...s.b]];
        s.a = s.b = null;
        continue;
      }
      const w = s.dec[key(s.a[0].id, s.b[0].id)]; // pasangan yang pernah diputuskan/TIE
      if (!w) return s;
      if (w === s.a[0].id) { s.out = [...s.out, s.a[0]]; s.a = s.a.slice(1); }
      else { s.out = [...s.out, s.b[0]]; s.b = s.b.slice(1); }
      continue;
    }
    if (s.queue.length >= 2) {
      s.a = s.queue[0]; s.b = s.queue[1]; s.queue = s.queue.slice(2); s.out = [];
      continue;
    }
    if (s.queue.length === 1) { s.next = [...s.next, s.queue[0]]; s.queue = []; }
    if (s.next.length === 1) { s.done = true; s.result = s.next[0]; return s; }
    s.queue = s.next; s.next = [];
  }
}

// side: "left" | "right" | "tie" (tie: tetap maju satu elemen, dicatat agar konsisten)
export function choose(st, side) {
  const l = st.a[0], r = st.b[0];
  const winner = side === "right" ? r : l;
  return normalize({ ...st, cmp: st.cmp + 1, dec: { ...st.dec, [key(l.id, r.id)]: winner.id } });
}

export const progress = (st) => (st.done ? 100 : Math.min(99, Math.round((st.cmp / st.total) * 100)));
