import { SITE } from "@/lib/utils";

/** Floating WhatsApp button (hidden when no number is set). */
export default function WhatsApp() {
  if (!SITE.contact.whatsapp) return null;
  return (
    <a href={`https://wa.me/${SITE.contact.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[18px] right-[18px] z-[60] grid h-[54px] w-[54px] place-items-center rounded-full bg-[#25d366] text-[#fff] shadow-[0_6px_18px_rgba(0,0,0,0.2)]">
      <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28" aria-hidden="true"><path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.46 3.45 1.32 4.95L2 22l5.2-1.36a9.96 9.96 0 0 0 4.84 1.23h.01c5.52 0 10-4.48 10-10s-4.48-9.87-10.01-9.87zm5.87 14.2c-.25.7-1.45 1.37-2 1.46-.51.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.68-.63-2.96-1.28-4.89-4.25-5.04-4.45-.15-.2-1.21-1.6-1.21-3.06 0-1.45.77-2.17 1.04-2.47.27-.3.6-.37.8-.37s.4 0 .58.01c.19.01.44-.07.68.52.25.6.86 2.07.93 2.22.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.76 1.26 1.64 2.04 1.13 1 2.07 1.32 2.38 1.47.31.15.48.13.66-.08.18-.2.77-.89.97-1.2.2-.3.4-.25.68-.15.27.1 1.75.83 2.05.98.3.15.5.22.57.35.08.13.08.72-.17 1.42z" /></svg>
    </a>
  );
}
