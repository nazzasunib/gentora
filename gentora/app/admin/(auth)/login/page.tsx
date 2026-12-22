import { redirect } from "next/navigation";
import { adminCount, currentAdmin } from "@/lib/auth";
import { LoginForm } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const n = await adminCount();
  if (n === 0) redirect("/admin/setup");
  if (await currentAdmin()) redirect("/admin");
  return (
    <>
      <h1 className="text-[22px] font-medium">Admin sign in</h1>
      <p className="mb-6 mt-1 text-[13px] text-muted">Manage products and orders.</p>
      {n < 0 ? <p className="text-[13px] text-[#8c3b27]">The database is not connected yet.</p> : <LoginForm />}
    </>
  );
}
