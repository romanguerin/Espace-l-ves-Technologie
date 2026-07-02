"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useStudentSession } from "@/context/StudentSessionContext";
import {
  getDeadlinesForClass,
  getStudentsByClass,
  submitAssignment,
} from "@/lib/firestore";
import type { Deadline, Student } from "@/types";
import SuccessMessage from "./SuccessMessage";

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/gif",
  "text/plain",
  "application/zip",
  "application/x-zip-compressed",
  "application/octet-stream",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function SubmissionForm() {
  const { session } = useStudentSession();
  const [students, setStudents] = useState<Student[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [deadlineId, setDeadlineId] = useState("");
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [coStudent2, setCoStudent2] = useState("");
  const [coStudent3, setCoStudent3] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!session) return;
    getDeadlinesForClass(session.classId).then((items) => {
      const upcoming = items.filter((d) => new Date(d.dueDate) >= new Date());
      setDeadlines(upcoming);
    });
    getStudentsByClass(session.classId).then(setStudents);
  }, [session]);

  useEffect(() => {
    if (!deadlineId) return;
    const selected = deadlines.find((d) => d.id === deadlineId);
    if (selected) setAssignmentTitle(selected.title);
  }, [deadlineId, deadlines]);

  const otherStudents = students.filter((s) => s.id !== session?.studentId);

  const availableForThird = otherStudents.filter(
    (s) => s.id !== coStudent2,
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError("");
    const selected = e.target.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setError("Le fichier ne doit pas dépasser 10 Mo.");
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!session) {
      setError("Vous devez être connecté pour soumettre un travail.");
      return;
    }
    if (!assignmentTitle.trim()) {
      setError("Veuillez indiquer le titre du travail.");
      return;
    }
    if (!file) {
      setError("Veuillez sélectionner un fichier à envoyer.");
      return;
    }
    if (coStudent2 && coStudent3 && coStudent2 === coStudent3) {
      setError("Les élèves du groupe doivent être différents.");
      return;
    }

    setLoading(true);
    try {
      const selectedDeadline = deadlines.find((d) => d.id === deadlineId);
      const additionalStudentIds = [coStudent2, coStudent3].filter(Boolean);

      await submitAssignment({
        session,
        assignmentTitle: assignmentTitle.trim(),
        deadlineId: deadlineId || undefined,
        courseId: selectedDeadline?.courseId,
        file,
        additionalStudentIds,
      });
      setSuccess(true);
      setFile(null);
      setDeadlineId("");
      setAssignmentTitle("");
      setCoStudent2("");
      setCoStudent3("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de l'envoi.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
        Connectez-vous avec le code de votre classe pour soumettre un travail.
      </p>
    );
  }

  if (success) {
    return (
      <SuccessMessage
        onClose={() => {
          setSuccess(false);
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg bg-slate-50 p-4">
        <p className="text-sm text-slate-600">Élève principal</p>
        <p className="font-medium text-slate-900">{session.studentName}</p>
        <p className="text-sm text-slate-500">{session.className}</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-sm font-medium text-slate-700">
          Travail de groupe (optionnel)
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Ajoutez jusqu&apos;à 2 autres élèves si vous rendez le travail à
          plusieurs.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="coStudent2"
              className="mb-1 block text-xs text-slate-600"
            >
              2ᵉ élève
            </label>
            <select
              id="coStudent2"
              value={coStudent2}
              onChange={(e) => {
                setCoStudent2(e.target.value);
                if (e.target.value === coStudent3) setCoStudent3("");
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500"
            >
              <option value="">— Aucun —</option>
              {otherStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="coStudent3"
              className="mb-1 block text-xs text-slate-600"
            >
              3ᵉ élève
            </label>
            <select
              id="coStudent3"
              value={coStudent3}
              onChange={(e) => setCoStudent3(e.target.value)}
              disabled={!coStudent2}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500 disabled:bg-slate-100"
            >
              <option value="">— Aucun —</option>
              {availableForThird.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {deadlines.length > 0 && (
        <div>
          <label
            htmlFor="deadline"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Échéance associée (optionnel)
          </label>
          <select
            id="deadline"
            value={deadlineId}
            onChange={(e) => setDeadlineId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500"
          >
            <option value="">— Autre travail —</option>
            {deadlines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} —{" "}
                {new Date(d.dueDate).toLocaleDateString("fr-FR")}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Titre du travail
        </label>
        <input
          id="title"
          type="text"
          value={assignmentTitle}
          onChange={(e) => setAssignmentTitle(e.target.value)}
          placeholder="Ex. Exercices Scratch – Séance 3"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tech-500 focus:outline-none focus:ring-1 focus:ring-tech-500"
          required
        />
      </div>

      <div>
        <label
          htmlFor="file"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Fichier à envoyer
        </label>
        <input
          id="file"
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          onChange={handleFileChange}
          className="w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-tech-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-tech-700 hover:file:bg-tech-100"
          required
        />
        <p className="mt-1 text-xs text-slate-500">
          Formats acceptés : PDF, images, code, archive ZIP — 10 Mo maximum
        </p>
        {file && (
          <p className="mt-2 text-sm text-slate-700">
            Fichier sélectionné : {file.name} (
            {(file.size / 1024).toFixed(1)} Ko)
          </p>
        )}
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-tech-600 px-4 py-3 text-sm font-semibold text-white hover:bg-tech-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {loading ? "Envoi en cours…" : "Envoyer le travail"}
      </button>
    </form>
  );
}
