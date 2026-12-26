"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { saveDesignAction } from "../../actions";
import { Submit } from "../../ui";
import { CARDS, HEROES, THEMES, type Design } from "@/lib/design";
import { cn } from "@/lib/utils";

/** Small moving sketch of each hero, so the choice is easy to picture. */
function HeroSketch({ id }: { id: string }) {
  return (
    <div className={cn("hs relative h-24 overflow-hidden rounded bg-[#e9e7e2]", `hs-${id}`)} aria-hidden="true">
      {id === "zoom" && <span className="hs-a absolute rounded bg-[#2f3a52]" />}
      {id === "film" && <div className="hs-a absolute inset-y-3 left-3 flex gap-2">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="block h-full w-10 rounded bg-[#2f3a52]" style={{ opacity: 1 - i * 0.15 }} />)}</div>}
      {id === "curtain" && <><span className="hs-l absolute inset-y-0 left-0 w-1/2 bg-[#2f3a52]" /><span className="hs-r absolute inset-y-0 right-0 w-1/2 bg-[#2f3a52]" /></>}
      {id === "runway" && <div className="absolute inset-0 flex items-end justify-center gap-1 pb-2">{[0.5, 0.75, 1].map((o, i) => <span key={i} className="hs-a block w-10 rounded-t bg-[#2f3a52]" style={{ opacity: o, height: `${50 + i * 18}%`, animationDelay: `${i * 0.3}s` }} />)}</div>}
      <style>{`
        .hs-zoom .hs-a{inset:8px;animation:hsZ 3.2s ease-in-out infinite}
        @keyframes hsZ{0%,15%{inset:8px}55%,70%{inset:22px 38%}100%{inset:8px}}
        .hs-film .hs-a{animation:hsF 4s ease-in-out infinite}
        @keyframes hsF{0%,10%{transform:translateX(30%)}90%,100%{transform:translateX(-60%)}}
        .hs-curtain .hs-l{animation:hsL 3.2s ease-in-out infinite}.hs-curtain .hs-r{animation:hsR 3.2s ease-in-out infinite}
        @keyframes hsL{0%,15%{transform:none}55%,70%{transform:translateX(-92%)}100%{transform:none}}
        @keyframes hsR{0%,15%{transform:none}55%,70%{transform:translateX(92%)}100%{transform:none}}
        .hs-runway .hs-a{animation:hsW 2.4s ease-in-out infinite alternate}
        @keyframes hsW{to{transform:translateY(-6px) scale(1.04)}}
        @media(prefers-reduced-motion:reduce){.hs *{animation:none!important}}
      `}</style>
    </div>
  );
}

function CardSketch({ id, bg, fg }: { id: string; bg: string; fg: string }) {
  const wrap: React.CSSProperties =
    id === "soft" ? { background: "#fff", padding: 6, borderRadius: 12, boxShadow: "0 10px 22px -14px rgba(0,0,0,.5)" }
    : id === "framed" ? { border: `1px solid ${fg}33`, padding: 5, textAlign: "center" } : {};
  return (
    <div className="flex h-28 items-center justify-center rounded" style={{ background: bg }} aria-hidden="true">
      <div className="w-[70px]" style={wrap}>
        <div className="h-14 bg-[#c9c4bb]" style={{ borderRadius: id === "rounded" ? 10 : id === "soft" ? 8 : 0 }} />
        <div className="mt-1.5 h-1.5 w-4/5 rounded-full" style={{ background: fg, opacity: 0.7, margin: id === "framed" ? "6px auto 0" : undefined }} />
        <div className="mt-1 h-1.5 w-2/5 rounded-full" style={{ background: fg, opacity: 0.35, margin: id === "framed" ? "4px auto 0" : undefined }} />
      </div>
    </div>
  );
}

export default function DesignForm({ design }: { design: Design }) {
  const [state, action] = useActionState(saveDesignAction, undefined);
  const [d, setD] = useState(design);
  const set = (k: keyof Design, v: string) => setD((x) => ({ ...x, [k]: v }));
  const box = "border border-line bg-[#fff]/70 p-5";
  return (
    <form action={action} className="space-y-6">
      {Object.entries(d).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {state?.error && <p role="alert" className="border border-[#B4533A]/40 bg-[#B4533A]/10 px-4 py-3 text-[13px] text-[#8c3b27]">{state.error}</p>}
      {state?.ok && <p role="status" className="border border-[#3c7a4a]/40 bg-[#3c7a4a]/10 px-4 py-3 text-[13px] text-[#2c5c37]">{state.ok} <a href="/" target="_blank" className="font-medium underline">Open the store ↗</a></p>}

      <section className={box}>
        <h2 className="text-[15px] font-semibold">Home page animation</h2>
        <p className="mb-4 mt-1 text-[13px] text-muted">The opening section of the home page. Every option scrolls straight into New arrivals.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {HEROES.map((h) => (
            <button key={h.id} type="button" onClick={() => set("hero", h.id)} aria-pressed={d.hero === h.id}
              className={cn("relative border p-3 text-left transition-colors", d.hero === h.id ? "border-[#161514] bg-[#fff]" : "border-line hover:border-[#161514]/40")}>
              {d.hero === h.id && <span className="absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-[#161514] text-[#fff]"><Check size={14} /></span>}
              <HeroSketch id={h.id} />
              <p className="mt-3 text-[14px] font-medium">{h.name}</p>
              <p className="mt-1 text-[12px] leading-snug text-muted">{h.note}</p>
            </button>
          ))}
        </div>
      </section>

      <section className={box}>
        <h2 className="text-[15px] font-semibold">Product card design</h2>
        <p className="mb-4 mt-1 text-[13px] text-muted">Used on the home page, the shop and the wishlist.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CARDS.map((c) => (
            <button key={c.id} type="button" onClick={() => set("card", c.id)} aria-pressed={d.card === c.id}
              className={cn("relative border p-3 text-left transition-colors", d.card === c.id ? "border-[#161514] bg-[#fff]" : "border-line hover:border-[#161514]/40")}>
              {d.card === c.id && <span className="absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-[#161514] text-[#fff]"><Check size={14} /></span>}
              <CardSketch id={c.id} bg={d.bg} fg={d.fg} />
              <p className="mt-3 text-[14px] font-medium">{c.name}</p>
              <p className="mt-1 text-[12px] leading-snug text-muted">{c.note}</p>
            </button>
          ))}
        </div>
      </section>

      <section className={box}>
        <h2 className="text-[15px] font-semibold">Colours</h2>
        <p className="mb-4 mt-1 text-[13px] text-muted">Pick a ready-made theme, or set your own colours below.</p>
        <div className="flex flex-wrap gap-3">
          {THEMES.map((t) => {
            const on = d.bg === t.bg && d.fg === t.fg && d.accent === t.accent;
            return (
              <button key={t.name} type="button" onClick={() => setD((x) => ({ ...x, bg: t.bg, fg: t.fg, accent: t.accent }))} aria-pressed={on}
                className={cn("flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-[13px]", on ? "border-[#161514] bg-[#fff] font-medium" : "border-line hover:border-[#161514]/40")}>
                <span className="flex h-7 w-7 overflow-hidden rounded-full border border-black/10"><span className="w-1/2" style={{ background: t.bg }} /><span className="w-1/2" style={{ background: t.accent }} /></span>
                {t.name}
              </button>
            );
          })}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {([["bg", "Background"], ["fg", "Text"], ["accent", "Buttons & accents"]] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-3 border border-line bg-[#fff] px-3 py-2.5 text-[13px]">
              <input type="color" value={d[k]} onChange={(e) => set(k, e.target.value)} className="h-9 w-11 cursor-pointer border-0 bg-transparent p-0" />
              <span><span className="block font-medium">{l}</span><span className="font-mono text-[12px] uppercase text-muted">{d[k]}</span></span>
            </label>
          ))}
        </div>
        <div className="mt-5 rounded border border-line p-6" style={{ background: d.bg, color: d.fg }}>
          <p className="text-[11px] uppercase tracking-[0.2em]" style={{ opacity: 0.6 }}>Preview</p>
          <p className="mt-2 font-display text-[30px] leading-none">Carry the day <em>with confidence.</em></p>
          <p className="mt-3 max-w-md text-[13px]" style={{ opacity: 0.7 }}>Business bags, backpacks and formal wear. Cash on Delivery nationwide.</p>
          <span className="mt-4 inline-block px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.1em]" style={{ background: d.accent, color: luminance(d.accent) > 0.45 ? "#161514" : "#f4f4f2" }}>Shop bags</span>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Submit>Save and publish</Submit>
        <button type="button" onClick={() => setD({ hero: "zoom", card: "classic", bg: "#f4f4f2", fg: "#161514", accent: "#161514" })} className="btn-ghost">Reset to default</button>
      </div>
    </form>
  );
}

function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
