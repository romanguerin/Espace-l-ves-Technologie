"use client";

import { StudentSessionProvider } from "@/context/StudentSessionContext";
import Header from "@/components/Header";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StudentSessionProvider>
      <Header />
      <main className="min-h-[calc(100vh-73px)] bg-slate-50">{children}</main>
    </StudentSessionProvider>
  );
}
