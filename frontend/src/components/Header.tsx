"use client";

import Link from "next/link";
import { useStudentSession } from "@/context/StudentSessionContext";
import { useStudentView, type StudentView } from "@/context/StudentViewContext";
import { isDemoMode } from "@/lib/firebase";

const NAV_ITEMS: { id: StudentView; label: string; requiresSession: boolean }[] =
  [
    { id: "accueil", label: "Accueil", requiresSession: false },
    { id: "soumettre", label: "Soumettre", requiresSession: true },
    { id: "profil", label: "Mon profil", requiresSession: true },
  ];

export default function Header() {
  const { session, logout } = useStudentSession();
  const { view, setView } = useStudentView();
  const demo = isDemoMode();

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <button
          type="button"
          onClick={() => setView("accueil")}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-tech-600 text-lg font-bold text-white">
            T
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Espace Élèves
            </p>
            <p className="text-xs text-slate-500">Technologie</p>
          </div>
        </button>

        <nav className="flex items-center gap-2 sm:gap-4">
          {demo && (
            <span className="hidden rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800 sm:inline">
              Mode démo
            </span>
          )}
          {session ? (
            <>
              {NAV_ITEMS.filter((item) => item.requiresSession).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`text-sm ${
                    view === item.id
                      ? "font-semibold text-tech-600"
                      : "text-slate-600 hover:text-tech-600"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={logout}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <Link
              href="/connexion"
              className="rounded-lg bg-tech-600 px-4 py-2 text-sm font-medium text-white hover:bg-tech-700"
            >
              Connexion
            </Link>
          )}
          <Link
            href="/admin"
            className="hidden text-xs text-slate-400 hover:text-slate-600 sm:inline"
          >
            Espace prof
          </Link>
        </nav>
      </div>
    </header>
  );
}
