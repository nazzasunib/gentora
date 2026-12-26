import { currentAdmin } from "@/lib/auth";
import { saveMedia } from "@/lib/db";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const MAX = 1_400_000; // the browser shrinks photos before sending; this keeps each one well inside a D1 row

/** Admin photo upload: the body is one image (already resized in the browser). Returns its address. */
export async function POST(req: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  const mime = (req.headers.get("content-type") ?? "").split(";")[0].trim();
  if (!TYPES[mime]) return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 415 });
  const bytes = await req.arrayBuffer();
  if (!bytes.byteLength) return Response.json({ error: "The photo is empty." }, { status: 400 });
  if (bytes.byteLength > MAX) return Response.json({ error: "The photo is too large. Try a smaller one." }, { status: 413 });
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  try {
    await saveMedia(id, mime, bytes);
  } catch {
    return Response.json({ error: "Could not save the photo. Please try again." }, { status: 500 });
  }
  return Response.json({ url: `/media/${id}.${TYPES[mime]}` });
}
