import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="Back to the store" className="mx-auto mb-8 block w-fit"><LogoMark className="h-10" /></Link>
        <div className="border border-line bg-[#fff]/80 p-7 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.4)]">{children}</div>
      </div>
    </div>
  );
}
