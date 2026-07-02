"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { getFirebaseAuth, isDemoMode } from "@/lib/firebase";
import {
  getAllSubmissionsForClass,
  importStudentsToClass,
  createClass,
} from "@/lib/firestore";
import { parseStudentsCsv } from "@/lib/csv-parser";
import type { Submission } from "@/types";

export default function AdminPage() {
  const demo = isDemoMode();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [demoAdmin, setDemoAdmin] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [classCode, setClassCode] = useState("TECHNO-5A-2026");
  const [className, setClassName] = useState("");
  const [schoolYear, setSchoolYear] = useState("2025-2026");
  const [icalUrl, setIcalUrl] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("demo-5a");

  const isAuthenticated = demo ? demoAdmin : !!user;

  useEffect(() => {
    if (demo) return;
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, setUser);
  }, [demo]);

  useEffect(() => {
    if (!isAuthenticated) return;
    getAllSubmissionsForClass(selectedClassId).then(setSubmissions);
  }, [isAuthenticated, selectedClassId]);

  const handleFirebaseLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const auth = getFirebaseAuth();
    if (!auth) {
      setError("Firebase non configuré.");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError("Identifiants incorrects.");
    }
  };

  const handleDemoLogin = (e: FormEvent) => {
    e.preventDefault();
    const expected = process.env.NEXT_PUBLIC_ADMIN_DEMO_KEY || "admin-demo";
    if (adminKey === expected) {
      setDemoAdmin(true);
      setError("");
    } else {
      setError("Code administrateur incorrect.");
    }
  };

  const handleLogout = async () => {
    if (demo) {
      setDemoAdmin(false);
      return;
    }
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  };

  const handleCsvImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage("");
    setError("");
    try {
      const text = await file.text();
      const students = parseStudentsCsv(text);
      const count = await importStudentsToClass(selectedClassId, students);
      setMessage(`${count} élève(s) importé(s) avec succès.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'import CSV.");
    }
    e.target.value = "";
  };

  const handleCreateClass = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const id = await createClass(classCode, className, schoolYear);
      setMessage(
        `Classe créée (identifiant : ${id}). Code : ${classCode.toUpperCase()}`,
      );
      setSelectedClassId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la création.");
    }
  };

  const handleIcalSync = async () => {
    setMessage("");
    setError("");
    if (!icalUrl) {
      setError("Veuillez saisir une URL de calendrier.");
      return;
    }
    try {
      const auth = getFirebaseAuth();
      const token =
        auth?.currentUser ? await auth.currentUser.getIdToken() : null;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/ical/sync", {
        method: "POST",
        headers,
        body: JSON.stringify({
          icalUrl,
          classId: selectedClassId,
          schoolYear,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur de synchronisation");
      setMessage(`${data.count} échéance(s) synchronisée(s).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de calendrier.");
    }
  };

  const handleDownloadZip = async () => {
    if (submissions.length === 0) {
      setError("Aucun travail à télécharger.");
      return;
    }
    const zip = new JSZip();
    const manifest: string[] = [];

    for (const sub of submissions) {
      manifest.push(
        `${sub.studentName};${sub.assignmentTitle};${sub.fileName};${sub.submittedAt}`,
      );
      if (sub.fileUrl && sub.fileUrl !== "#") {
        try {
          const res = await fetch(sub.fileUrl);
          const blob = await res.blob();
          const folder = sub.studentName.replace(/\s+/g, "_");
          zip.file(`${folder}/${sub.fileName}`, blob);
        } catch {
          manifest.push(`[ERREUR] ${sub.fileName} non téléchargeable`);
        }
      }
    }

    zip.file(
      "recapitulatif.csv",
      "eleves;titre;fichier;date\n" + manifest.join("\n"),
    );
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `travaux-${selectedClassId}-${Date.now()}.zip`);
    setMessage("Archive compressée générée.");
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Espace professeur
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Connexion réservée au professeur.
          </p>

          {demo ? (
            <>
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Mode démo actif</p>
                <p className="mt-2">
                  Utilisez le code professeur suivant pour vous connecter :
                </p>
                <p className="mt-2 font-mono text-base font-bold">
                  admin-demo
                </p>
                <p className="mt-2 text-xs text-amber-800">
                  Code classe élève : TECHNO-5A-2026
                </p>
              </div>
              <form onSubmit={handleDemoLogin} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Code professeur
                  </label>
                  <input
                    type="password"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    placeholder="admin-demo"
                  />
                </div>
                {error && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
                >
                  Se connecter
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleFirebaseLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                className="w-full rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
              >
                Se connecter
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Espace professeur
          </h1>
          <p className="text-sm text-slate-600">
            Gestion des classes, import et téléchargements
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          Déconnexion
        </button>
      </div>

      {(message || error) && (
        <div className="mb-6 space-y-2">
          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
              {message}
            </p>
          )}
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">Créer une classe</h2>
          <form onSubmit={handleCreateClass} className="mt-4 space-y-3">
            <input
              value={classCode}
              onChange={(e) => setClassCode(e.target.value)}
              placeholder="Code (ex. TECHNO-5A-2026)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
            <input
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Nom de la classe"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
            <input
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value)}
              placeholder="Année scolaire"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
            <button
              type="submit"
              className="rounded-lg bg-tech-600 px-4 py-2 text-sm font-medium text-white hover:bg-tech-700"
            >
              Créer la classe
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">
            Importer la liste d&apos;élèves (CSV)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Colonnes : prenom, nom, email (optionnel)
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleCsvImport}
            className="mt-4 w-full text-sm"
          />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="font-semibold text-slate-900">
            Synchroniser le calendrier
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Collez l&apos;URL secrète de votre Google Agenda ou Outlook.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={icalUrl}
              onChange={(e) => setIcalUrl(e.target.value)}
              placeholder="https://calendar.google.com/calendar/ical/..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              onClick={handleIcalSync}
              className="rounded-lg bg-tech-600 px-4 py-2 text-sm font-medium text-white hover:bg-tech-700"
            >
              Synchroniser
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900">
              Travaux rendus ({submissions.length})
            </h2>
            <button
              onClick={handleDownloadZip}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Télécharger tout (archive)
            </button>
          </div>
          <div className="mt-4 max-h-64 overflow-y-auto">
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500">Aucun travail rendu.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="py-2 pr-4">Élève</th>
                    <th className="py-2 pr-4">Travail</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4">
                        {s.studentNames || s.studentName}
                      </td>
                      <td className="py-2 pr-4">{s.assignmentTitle}</td>
                      <td className="py-2">
                        {new Date(s.submittedAt).toLocaleDateString("fr-FR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
