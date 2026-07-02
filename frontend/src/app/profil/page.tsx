"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStudentView } from "@/context/StudentViewContext";

export default function ProfilRedirect() {
  const router = useRouter();
  const { setView } = useStudentView();

  useEffect(() => {
    setView("profil");
    router.replace("/");
  }, [router, setView]);

  return (
    <p className="p-8 text-center text-slate-500">Redirection en cours…</p>
  );
}
