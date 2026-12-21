import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/backend/styles/admin.css";

export const metadata: Metadata = {
  title: {
    default: "Command Portal | Go Nepal Expedition",
    template: "%s | Command Portal",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-portal min-h-screen w-full bg-[#f8fafc] font-sans text-[#0f1c2e] selection:bg-[#0f766e] selection:text-white">
      {children}
    </div>
  );
}
