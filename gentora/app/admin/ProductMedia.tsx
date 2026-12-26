"use client";

/**
 * Admin product photos and colour variants.
 * Photos are shrunk in the browser (WebP, up to 1600 px) and uploaded to /admin/upload.
 * A colour can be added from a photo: its main colour is detected and named automatically.
 */
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, Plus, Star, Trash2, Wand2, X } from "lucide-react";
import type { ColorOption } from "@/lib/types";
import { colorName, toHex } from "@/lib/colors";
import { cn } from "@/lib/utils";

const field = "w-full border border-line bg-[#fff] px-3 py-2 text-[14px] text-deep outline-none transition-colors placeholder:text-deep/35 focus:border-deep";

async function bitmapOf(file: File) {
  return await createImageBitmap(file);
}

/** Shrinks a photo to WebP (max 1600 px) and uploads it. Returns the photo's address. */
export async function uploadPhoto(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|heic|heif|avif|gif)$/i.test(file.type)) throw new Error(`“${file.name}” is not a photo.`);
  const bmp = await bitmapOf(file);
  let size = 1600, q = 0.84, blob: Blob | null = null;
  for (let tries = 0; tries < 4; tries++) {
    const k = Math.min(1, size / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", q));
    if (!blob || blob.type !== "image/webp") blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));
    if (blob && blob.size <= 1_300_000) break;
    size = Math.round(size * 0.8); q -= 0.08;
  }
  if (!blob) throw new Error("This photo could not be read.");
  const res = await fetch("/admin/upload", { method: "POST", headers: { "content-type": blob.type }, body: blob });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed. Please try again.");
  return data.url;
}

/** The product's main colour in a photo: ignores the background (read from the corners) and takes the commonest shade. */
export async function detectColor(file: File): Promise<string> {
  const bmp = await bitmapOf(file);
  const S = 90, c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(bmp, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S).data;
  const px = (x: number, y: number) => { const i = (y * S + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  // the background, read from each corner separately (a photo can have a wall above and a table below)
  const corners: number[][] = [];
  for (const [x0, y0] of [[0, 0], [S - 8, 0], [0, S - 8], [S - 8, S - 8]]) {
    const c = [0, 0, 0]; let n = 0;
    for (let y = y0; y < y0 + 8; y++) for (let x = x0; x < x0 + 8; x++) { const p = px(x, y); c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; n++; }
    corners.push(c.map((v) => v / n));
  }
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  const all = { n: 0, r: 0, g: 0, b: 0 };
  for (let y = Math.round(S * 0.1); y < S * 0.92; y++) for (let x = Math.round(S * 0.1); x < S * 0.9; x++) {
    const [r, gg, b, a] = px(x, y);
    if (a < 128) continue;
    all.n++; all.r += r; all.g += gg; all.b += b;
    if (Math.min(...corners.map((c) => Math.hypot(r - c[0], gg - c[1], b - c[2]))) < 48) continue;   // background
    const w = Math.exp(-(((x - S / 2) / (S * 0.32)) ** 2 + ((y - S * 0.55) / (S * 0.36)) ** 2));   // the product is usually in the middle
    const key = ((r >> 5) << 6) | ((gg >> 5) << 3) | (b >> 5);
    const e = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    e.n += w; e.r += r * w; e.g += gg * w; e.b += b * w; buckets.set(key, e);
  }
  let best = [...buckets.values()].sort((a, b) => b.n - a.n)[0];
  if (!best || best.n < 3) best = all;
  return best.n ? toHex(best.r / best.n, best.g / best.n, best.b / best.n) : "#777777";
}

/* ---------------- photos ---------------- */

function Thumbs({ list, onChange, small }: { list: string[]; onChange: (l: string[]) => void; small?: boolean }) {
  const move = (i: number, d: number) => { const l = [...list]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; onChange(l); };
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((u, i) => (
        <div key={u + i} className={cn("group relative overflow-hidden border bg-[#f3f3f3]", i === 0 && !small ? "border-[#161514]" : "border-line", small ? "h-16 w-14" : "h-28 w-24")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u} alt="" className="h-full w-full object-cover" />
          {i === 0 && !small && <span className="absolute left-1 top-1 bg-[#161514] px-1.5 py-0.5 text-[10px] font-medium text-[#fff]">Main</span>}
          <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            {!small && <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left" className="p-1 text-[#fff] disabled:opacity-30"><ArrowLeft size={13} /></button>}
            {!small && i > 0 && <button type="button" onClick={() => onChange([u, ...list.filter((_, k) => k !== i)])} aria-label="Make main photo" className="p-1 text-[#fff]"><Star size={13} /></button>}
            <button type="button" onClick={() => onChange(list.filter((_, k) => k !== i))} aria-label="Remove photo" className="p-1 text-[#fff]"><Trash2 size={13} /></button>
            {!small && <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move right" className="p-1 text-[#fff] disabled:opacity-30"><ArrowRight size={13} /></button>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Uploads the chosen files one by one; reports progress and errors. */
function useUploader() {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const run = async (files: FileList | File[] | null, done: (urls: string[]) => void) => {
    const list = Array.from(files ?? []);
    if (!list.length) return;
    setError(""); setBusy(list.length);
    const urls: string[] = [];
    for (const f of list) {
      try { urls.push(await uploadPhoto(f)); } catch (e) { setError((e as Error).message); }
      setBusy((b) => b - 1);
    }
    if (urls.length) done(urls);
  };
  return { busy, error, run, setError };
}

export function PhotoField({ initial }: { initial: string[] }) {
  const [list, setList] = useState(initial);
  const [link, setLink] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const up = useUploader();
  const addLink = () => {
    const urls = link.split(/\s+/).map((s) => s.trim()).filter((s) => /^https:\/\/|^\//.test(s));
    if (!urls.length) { up.setError("Paste a link that starts with https://"); return; }
    setList((l) => [...l, ...urls]); setLink(""); up.setError("");
  };
  return (
    <div className="space-y-3">
      <input type="hidden" name="images" value={list.join("\n")} />
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); up.run(e.dataTransfer.files, (u) => setList((l) => [...l, ...u])); }}
        className={cn("flex flex-col items-center justify-center gap-2 border border-dashed px-4 py-7 text-center transition-colors", over ? "border-[#161514] bg-[#161514]/[0.04]" : "border-line")}
      >
        {up.busy ? <p className="flex items-center gap-2 text-[14px]"><Loader2 size={16} className="animate-spin" /> Uploading {up.busy} photo{up.busy > 1 ? "s" : ""}…</p> : <>
          <ImagePlus size={26} strokeWidth={1.4} className="text-muted" />
          <p className="text-[14px]"><button type="button" onClick={() => input.current?.click()} className="font-medium underline underline-offset-4">Choose photos</button> or drag them here</p>
          <p className="text-[12px] text-muted">JPG, PNG or WebP. Large photos are made smaller automatically.</p>
        </>}
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { up.run(e.target.files, (u) => setList((l) => [...l, ...u])); e.target.value = ""; }} />
      </div>
      {up.error && <p role="alert" className="text-[13px] text-[#8c3b27]">{up.error}</p>}
      {list.length > 0 && <Thumbs list={list} onChange={setList} />}
      {showLink ? (
        <div className="flex gap-2"><input value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLink(); } }} placeholder="https://… (photo link)" className={field} /><button type="button" onClick={addLink} className="btn-ghost shrink-0 !px-4">Add</button></div>
      ) : <button type="button" onClick={() => setShowLink(true)} className="flex items-center gap-1.5 text-[12px] text-muted hover:text-deep"><Link2 size={13} /> Add a photo by link instead</button>}
    </div>
  );
}

/* ---------------- colours ---------------- */

type Row = { key: number; name: string; hex: string; stock: string; images: string[]; named: boolean };
let seq = 0;
const toRow = (c: ColorOption): Row => ({ key: ++seq, name: c.name, hex: /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#777777", stock: c.stock == null ? "" : String(c.stock), images: c.images ?? [], named: true });

function ColourRow({ row, set, remove }: { row: Row; set: (r: Partial<Row>) => void; remove: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const up = useUploader();
  return (
    <div className="grid gap-3 border border-line bg-[#fff] p-3 sm:grid-cols-[auto_1fr_110px_auto] sm:items-start">
      <label className="relative block h-10 w-10 cursor-pointer overflow-hidden rounded-full border border-line" title="Pick the colour">
        <span className="absolute inset-0" style={{ background: row.hex }} />
        <input type="color" value={row.hex} onChange={(e) => set({ hex: e.target.value, ...(row.named ? {} : { name: colorName(e.target.value) }) })} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Colour" />
      </label>
      <div className="space-y-2">
        <input value={row.name} onChange={(e) => set({ name: e.target.value, named: e.target.value.trim() !== "" })} placeholder={colorName(row.hex) || "Colour name"} className={field} aria-label="Colour name" />
        <div className="flex flex-wrap items-center gap-2">
          <Thumbs list={row.images} onChange={(images) => set({ images })} small />
          <button type="button" onClick={() => input.current?.click()} className="flex h-16 w-14 flex-col items-center justify-center gap-1 border border-dashed border-line text-[10px] text-muted hover:border-deep hover:text-deep">
            {up.busy ? <Loader2 size={15} className="animate-spin" /> : <><ImagePlus size={15} /> Photos</>}
          </button>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { up.run(e.target.files, (u) => set({ images: [...row.images, ...u] })); e.target.value = ""; }} />
        </div>
        {up.error && <p role="alert" className="text-[12px] text-[#8c3b27]">{up.error}</p>}
      </div>
      <div>
        <input type="number" min={0} step={1} value={row.stock} onChange={(e) => set({ stock: e.target.value })} placeholder="Qty" className={field} aria-label={`Pieces in ${row.name || "this colour"}`} />
        <p className="mt-1 text-[11px] text-muted">in stock</p>
      </div>
      <button type="button" onClick={remove} aria-label={`Remove ${row.name || "colour"}`} className="justify-self-end p-2 text-muted hover:text-[#B4533A]"><X size={16} /></button>
    </div>
  );
}

export function ColourVariants({ initial, onTotal }: { initial: ColorOption[]; onTotal: (n: number | null) => void }) {
  const [rows, setRows] = useState<Row[]>(() => initial.map(toRow));
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const update = (next: Row[]) => {
    setRows(next);
    const counted = next.filter((r) => r.stock.trim() !== "");
    onTotal(counted.length ? counted.reduce((s, r) => s + Math.max(0, Math.round(Number(r.stock) || 0)), 0) : null);
  };
  const json = JSON.stringify(rows.filter((r) => (r.name.trim() || colorName(r.hex))).map((r) => ({
    name: (r.name.trim() || colorName(r.hex)).slice(0, 40), hex: r.hex,
    ...(r.stock.trim() !== "" ? { stock: Math.max(0, Math.round(Number(r.stock) || 0)) } : {}),
    ...(r.images.length ? { images: r.images } : {}),
  })));
  // one new colour per photo: its colour is read from the photo and named automatically
  const fromPhotos = async (files: FileList | null) => {
    const list = Array.from(files ?? []);
    if (!list.length) return;
    setError(""); setBusy(list.length);
    const added: Row[] = [];
    for (const f of list) {
      try {
        const hex = await detectColor(f);
        const url = await uploadPhoto(f);
        const base = colorName(hex), taken = new Set([...rows, ...added].map((r) => (r.name.trim() || colorName(r.hex)).toLowerCase()));
        let name = base;
        for (let k = 2; taken.has(name.toLowerCase()); k++) name = `${base} ${k}`;
        added.push({ key: ++seq, name, hex, stock: "", images: [url], named: false });
      } catch (e) { setError((e as Error).message); }
      setBusy((b) => b - 1);
    }
    update([...rows, ...added]);
  };
  return (
    <div className="space-y-3">
      <input type="hidden" name="colors" value={json} />
      {rows.length === 0 && <p className="text-[13px] text-muted">No colours yet. Add one for each colour you sell this product in.</p>}
      {rows.map((r, i) => (
        <ColourRow key={r.key} row={r} set={(p) => update(rows.map((x, k) => (k === i ? { ...x, ...p } : x)))} remove={() => update(rows.filter((_, k) => k !== i))} />
      ))}
      {error && <p role="alert" className="text-[13px] text-[#8c3b27]">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy > 0} className="btn-gold !px-4 !py-2.5">
          {busy ? <><Loader2 size={14} className="animate-spin" /> Reading {busy} photo{busy > 1 ? "s" : ""}…</> : <><Wand2 size={14} /> Add colours from photos</>}
        </button>
        <button type="button" onClick={() => update([...rows, { key: ++seq, name: "", hex: "#6e4127", stock: "", images: [], named: false }])} className="btn-ghost !px-4 !py-2.5"><Plus size={14} /> Add colour</button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { fromPhotos(e.target.files); e.target.value = ""; }} />
      </div>
      <p className="text-[12px] text-muted">Tip: choose one photo of each colour (e.g. the black, brown and tan bag). Each becomes a colour with its name filled in. Check the names, then type how many you have of each.</p>
    </div>
  );
}
