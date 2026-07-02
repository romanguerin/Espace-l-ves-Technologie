"use client";

import Link from "next/link";
import { useStudentSession } from "@/context/StudentSessionContext";
import { isDemoMode } from "@/lib/firebase";

export default function Header() {
  const { session, logout } = useStudentSession();
  const demo = isDemoMode();

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-tech-600 text-lg font-bold text-white">
            T
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Espace Élèves
            </p>
            <p className="text-xs text-slate-500">Technologie</p>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          {demo && (
            <span className="hidden rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800 sm:inline">
              Mode démo
            </span>
          )}
          {session ? (
            <>
              <Link
                href="/profil"
                className="text-sm text-slate-600 hover:text-tech-600"
              >
                Mon profil
              </Link>
              <Link
                href="/soumettre"
                className="rounded-lg bg-tech-600 px-3 py-2 text-sm font-medium text-white hover:bg-tech-700 sm:px-4"
              >
                Soumettre un travail
              </Link>
              <button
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
        </nav>
      </div>
    </header>
  );
}
