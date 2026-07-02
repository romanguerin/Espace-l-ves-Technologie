"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStudentSession } from "@/context/StudentSessionContext";
import {
  getCoursesForClass,
  getUpcomingDeadlines,
} from "@/lib/firestore";
import { isDemoMode } from "@/lib/firebase";
import CourseCard from "@/components/CourseCard";
import DeadlineCard from "@/components/DeadlineCard";
import type { Course, Deadline } from "@/types";

export default function HomePage() {
  const { session } = useStudentSession();
  const [courses, setCourses] = useState<Course[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [loading, setLoading] = useState(false);
  const demo = isDemoMode();

  useEffect(() => {
    const classId = session?.classId ?? (demo ? "demo-5a" : null);
    if (!classId) return;

    setLoading(true);
    Promise.all([
      getCoursesForClass(classId),
      getUpcomingDeadlines(classId),
    ])
      .then(([crs, dls]) => {
        setCourses(crs);
        setDeadlines(dls.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, [session, demo]);

  const now = new Date();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <section className="mb-10 rounded-2xl bg-gradient-to-br from-tech-600 to-tech-700 px-6 py-10 text-white shadow-lg sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Espace Élèves – Technologie
        </h1>
        <p className="mt-3 max-w-2xl text-tech-100">
          Consultez vos cours, respectez les échéances et soumettez vos travaux
          en quelques clics.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {session ? (
            <Link
              href="/soumettre"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-tech-700 hover:bg-tech-50"
            >
              Soumettre un travail
            </Link>
          ) : (
            <Link
              href="/connexion"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-tech-700 hover:bg-tech-50"
            >
              Se connecter
            </Link>
          )}
          {session && (
            <Link
              href="/profil"
              className="rounded-lg border border-white/40 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
            >
              Mon profil
            </Link>
          )}
        </div>
        {demo && (
          <p className="mt-4 text-sm text-tech-100">
            Mode démo actif — code classe :{" "}
            <code className="rounded bg-white/20 px-2 py-0.5">TECHNO-5A-2026</code>
          </p>
        )}
      </section>

      {session && (
        <p className="mb-6 text-sm text-slate-600">
          Bonjour <strong>{session.studentName}</strong> —{" "}
          {session.className} ({session.schoolYear})
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">
              Prochaines échéances
            </h2>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Chargement…</p>
          ) : deadlines.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Aucune échéance à venir.
            </p>
          ) : (
            <div className="space-y-3">
              {deadlines.map((d) => (
                <DeadlineCard key={d.id} deadline={d} compact />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold text-slate-900">
            Cours en cours
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Chargement…</p>
          ) : courses.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Aucun cours disponible.
            </p>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => {
                const visible =
                  !course.locked || new Date(course.unlockDate) <= now;
                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    visible={visible}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
