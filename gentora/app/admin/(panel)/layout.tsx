import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, ExternalLink, LayoutDashboard, LogOut, Package, Palette, ShoppingBag } from "lucide-react";
import { currentAdmin } from "@/lib/auth";
import { LogoMark } from "@/components/ui/Logo";
import { logoutAction } from "../actions";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return (
    <div className="admin-zone lg:grid lg:min-h-screen lg:grid-cols-[232px_1fr]">
      <aside className="dark-zone flex flex-col bg-[#161514] px-4 py-5 lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin" className="block w-fit px-2"><LogoMark className="h-8" /></Link>
          <p className="hidden px-2 pt-2 text-[11px] text-muted lg:block">Admin</p>
        </div>
        <AdminNav
          items={[
            { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
            { href: "/admin/products", label: "Products", icon: <Package size={16} /> },
            { href: "/admin/orders", label: "Orders", icon: <ShoppingBag size={16} /> },
            { href: "/admin/summary", label: "Summary", icon: <BarChart3 size={16} /> },
            { href: "/admin/design", label: "Web Design", icon: <Palette size={16} /> },
          ]}
        />
        <div className="mt-auto hidden space-y-1 border-t border-line pt-4 lg:block">
          <Link href="/" target="_blank" className="flex items-center gap-2.5 rounded px-2 py-2 text-[13px] text-muted hover:text-white"><ExternalLink size={15} /> View store</Link>
          <form action={logoutAction}><button className="flex w-full items-center gap-2.5 rounded px-2 py-2 text-[13px] text-muted hover:text-white"><LogOut size={15} /> Sign out</button></form>
          <p className="truncate px-2 pt-2 text-[11px] text-muted">{admin.email}</p>
        </div>
      </aside>
      <div className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">{children}</div>
    </div>
  );
}
