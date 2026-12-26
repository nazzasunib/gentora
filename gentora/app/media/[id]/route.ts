import { getMedia } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Serves photos uploaded in the admin. Each address is unique, so browsers and Cloudflare may keep it for a year. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const key = id.replace(/\.(webp|jpg|png)$/, "");
  if (!/^[0-9a-f]{20}$/.test(key)) return new Response("Not found", { status: 404 });
  const m = await getMedia(key);
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(m.bytes as unknown as BodyInit, { headers: { "content-type": m.mime, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
}
