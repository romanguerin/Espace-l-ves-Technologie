"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStudentView } from "@/context/StudentViewContext";

export default function SoumettreRedirect() {
  const router = useRouter();
  const { setView } = useStudentView();

  useEffect(() => {
    setView("soumettre");
    router.replace("/");
  }, [router, setView]);

  return (
    <p className="p-8 text-center text-slate-500">Redirection en cours…</p>
  );
}
