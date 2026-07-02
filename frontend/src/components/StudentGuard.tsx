"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStudentSession } from "@/context/StudentSessionContext";

interface StudentGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export default function StudentGuard({
  children,
  redirectTo = "/connexion",
}: StudentGuardProps) {
  const { session, isLoading } = useStudentSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !session) {
      router.replace(redirectTo);
    }
  }, [session, isLoading, router, redirectTo]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-slate-500">Chargement…</p>
      </div>
    );
  }

  if (!session) return null;

  return <>{children}</>;
}
