"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  authenticateStudent,
  getStudentsByClass,
  validateClassCode,
} from "@/lib/firestore";
import { useStudentSession } from "@/context/StudentSessionContext";
import type { Student } from "@/types";

export default function ConnexionPage() {
  const router = useRouter();
  const { login } = useStudentSession();
  const [step, setStep] = useState<"code" | "student">("code");
  const [classCode, setClassCode] = useState("");
  const [className, setClassName] = useState("");
  const [schoolYear, setSchoolYear] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCodeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const classRoom = await validateClassCode(classCode);
      if (!classRoom) {
        setError("Code de classe invalide. Vérifiez auprès de votre professeur.");
        return;
      }

      const classStudents = await getStudentsByClass(classRoom.id);
      if (classStudents.length === 0) {
        setError("Aucun élève enregistré pour cette classe.");
        return;
      }

      setClassName(classRoom.name);
      setSchoolYear(classRoom.schoolYear);
      setStudents(classStudents);
      setStep("student");
    } catch {
      setError("Erreur de connexion. Réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  const handleStudentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const classRoom = await validateClassCode(classCode);
      if (!classRoom) {
        setError("Session expirée. Recommencez la connexion.");
        setStep("code");
        return;
      }

      const session = await authenticateStudent(classRoom, studentId);
      if (!session) {
        setError("Élève non trouvé.");
        return;
      }

      login(session);
      router.push("/");
    } catch {
      setError("Erreur de connexion. Réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Connexion élève</h1>
        <p className="mt-2 text-sm text-slate-600">
          Entrez le code de votre classe, puis sélectionnez votre nom.
        </p>

        {step === "code" ? (
          <form onSubmit={handleCodeSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="code"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Code de classe
              </label>
              <input
                id="code"
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="TECHNO-5A-2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500"
                required
              />
            </div>
            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-tech-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-tech-700 disabled:opacity-60"
            >
              {loading ? "Vérification…" : "Continuer"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleStudentSubmit} className="mt-6 space-y-4">
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="font-medium text-slate-900">{className}</p>
              <p className="text-slate-500">{schoolYear}</p>
            </div>
            <div>
              <label
                htmlFor="student"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Votre nom
              </label>
              <select
                id="student"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500"
                required
              >
                <option value="">— Sélectionnez votre nom —</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName}
                  </option>
                ))}
              </select>
            </div>
            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep("code");
                  setError("");
                }}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                Retour
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-lg bg-tech-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-tech-700 disabled:opacity-60"
              >
                {loading ? "Connexion…" : "Se connecter"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
