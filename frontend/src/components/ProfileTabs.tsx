"use client";

import { useEffect, useState } from "react";
import { useStudentSession } from "@/context/StudentSessionContext";
import {
  getSubmissionsByStudent,
  getUpcomingDeadlines,
  getVisibleCourses,
} from "@/lib/firestore";
import type { Course, Deadline, Submission } from "@/types";
import DeadlineCard from "./DeadlineCard";
import CourseCard from "./CourseCard";

type Tab = "travaux" | "echeances" | "ressources";

export default function ProfileTabs() {
  const { session } = useStudentSession();
  const [tab, setTab] = useState<Tab>("travaux");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    Promise.all([
      getSubmissionsByStudent(session.studentId, session.classCode),
      getUpcomingDeadlines(session.classId),
      getVisibleCourses(session.classId),
    ])
      .then(([subs, dls, crs]) => {
        setSubmissions(subs);
        setDeadlines(dls);
        setCourses(crs);
      })
      .finally(() => setLoading(false));
  }, [session]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "travaux", label: "Travaux rendus" },
    { id: "echeances", label: "Échéances" },
    { id: "ressources", label: "Ressources" },
  ];

  if (!session) return null;

  return (
    <div>
      <div className="mb-6 border-b border-slate-200">
        <nav className="-mb-px flex gap-4 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition ${
                tab === t.id
                  ? "border-tech-600 text-tech-600"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {loading ? (
        <p className="text-slate-500">Chargement…</p>
      ) : (
        <>
          {tab === "travaux" && (
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Aucun travail rendu pour le moment.
                </p>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-lg border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-900">
                          {sub.assignmentTitle}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {new Date(sub.submittedAt).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" · "}
                          {sub.schoolYear}
                        </p>
                        {sub.studentIds.length > 1 && (
                          <p className="mt-1 text-xs text-slate-500">
                            Groupe : {sub.studentNames}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {sub.onTime && (
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">
                            À l&apos;heure
                          </span>
                        )}
                        {sub.grade && (
                          <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                            {sub.grade}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      📎 {sub.fileName}
                    </p>
                    {sub.comment && (
                      <p className="mt-2 rounded bg-slate-50 p-2 text-sm text-slate-700">
                        💬 {sub.comment}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "echeances" && (
            <div className="space-y-3">
              {deadlines.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Aucune échéance à venir.
                </p>
              ) : (
                deadlines.map((d) => <DeadlineCard key={d.id} deadline={d} />)
              )}
            </div>
          )}

          {tab === "ressources" && (
            <div className="space-y-4">
              {courses.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Aucune ressource disponible pour le moment.
                </p>
              ) : (
                courses.map((c) => (
                  <CourseCard key={c.id} course={c} visible />
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
