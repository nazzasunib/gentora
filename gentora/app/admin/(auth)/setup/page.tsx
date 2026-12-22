import { redirect } from "next/navigation";
import { adminCount } from "@/lib/auth";
import { SetupForm } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create admin account" };

/** One-time setup: only available while no admin account exists. */
export default async function SetupPage() {
  const n = await adminCount();
  if (n > 0) redirect("/admin/login");
  return (
    <>
      <h1 className="text-[22px] font-medium">Create the admin account</h1>
      <p className="mb-6 mt-1 text-[13px] text-muted">This page works only once — after this, sign in with these details.</p>
      {n < 0 ? <p className="text-[13px] text-[#8c3b27]">The database is not connected yet.</p> : <SetupForm />}
    </>
  );
}
