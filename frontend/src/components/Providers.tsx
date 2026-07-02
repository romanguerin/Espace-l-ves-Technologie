"use client";

import { StudentSessionProvider } from "@/context/StudentSessionContext";
import { StudentViewProvider } from "@/context/StudentViewContext";
import Header from "@/components/Header";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StudentSessionProvider>
      <StudentViewProvider>
        <Header />
        <main className="min-h-[calc(100vh-73px)] bg-slate-50">{children}</main>
      </StudentViewProvider>
    </StudentSessionProvider>
  );
}
