"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useStudentSession } from "@/context/StudentSessionContext";
import {
  getDeadlinesForClass,
  submitAssignment,
} from "@/lib/firestore";
import type { Deadline } from "@/types";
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

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo

export default function SubmissionForm() {
  const { session } = useStudentSession();
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [deadlineId, setDeadlineId] = useState("");
  const [assignmentTitle, setAssignmentTitle] = useState("");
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
  }, [session]);

  useEffect(() => {
    if (!deadlineId) return;
    const selected = deadlines.find((d) => d.id === deadlineId);
    if (selected) setAssignmentTitle(selected.title);
  }, [deadlineId, deadlines]);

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

    setLoading(true);
    try {
      const selectedDeadline = deadlines.find((d) => d.id === deadlineId);
      await submitAssignment({
        session,
        assignmentTitle: assignmentTitle.trim(),
        deadlineId: deadlineId || undefined,
        courseId: selectedDeadline?.courseId,
        file,
      });
      setSuccess(true);
      setFile(null);
      setDeadlineId("");
      setAssignmentTitle("");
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
        <p className="text-sm text-slate-600">Élève connecté</p>
        <p className="font-medium text-slate-900">{session.studentName}</p>
        <p className="text-sm text-slate-500">{session.className}</p>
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
          Formats acceptés : PDF, images, code, ZIP — 10 Mo maximum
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
        {loading ? "Envoi en cours…" : "Envoyer mon travail"}
      </button>
    </form>
  );
}
