"use client";

import { usePathname } from "next/navigation";

export default function WhatsAppFloatButton({
  phone = "9779823456678",
}: {
  phone?: string;
}) {
  const pathname = usePathname();

  // Keep admin dashboard clutter-free
  if (pathname?.startsWith("/admin")) return null;

  const digits = phone.replace(/[^\d]/g, "") || "9779823456678";
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    "Hello GoNepal Tours and Travel! I would like to inquire about a tour or trek.",
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp (+977 9823456678)"
      title="Chat on WhatsApp (+977 9823456678)"
      className="notranslate fixed bottom-5 right-5 z-[70] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.45)] ring-4 ring-white/80 transition-transform duration-200 hover:scale-110 active:scale-95 sm:bottom-6 sm:right-6"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.21c-.24.68-1.42 1.3-1.96 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
      </svg>
    </a>
  );
}
