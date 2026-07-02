"use client";

import { useStudentSession } from "@/context/StudentSessionContext";

export default function ProfileHeader() {
  const { session } = useStudentSession();
  if (!session) return null;
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-slate-900">Mon profil</h1>
      <p className="mt-1 text-sm text-slate-600">
        {session.studentName} — {session.className}
      </p>
    </div>
  );
}
