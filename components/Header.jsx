"use client";
import { useState } from "react";

export default function Header() {
  const [noLogo, setNoLogo] = useState(false);
  return (
    <header className="flex items-center gap-3 border-b border-pink-100 bg-white px-4 py-3">
      {noLogo ? (
        <div className="grid h-10 w-10 place-items-center rounded-full bg-brand text-xs font-bold text-white">OBI</div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/logo.png" alt="OBI Logo" className="h-10 w-auto" onError={() => setNoLogo(true)} />
      )}
      <span className="text-xl font-extrabold tracking-wide text-brand">OBI SORTER</span>
    </header>
  );
}
