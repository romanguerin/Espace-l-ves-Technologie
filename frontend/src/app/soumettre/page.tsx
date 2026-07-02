import StudentGuard from "@/components/StudentGuard";
import SubmissionForm from "@/components/SubmissionForm";

export default function SoumettrePage() {
  return (
    <StudentGuard>
      <div className="mx-auto max-w-lg px-4 py-8">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">
          Soumettre un travail
        </h1>
        <p className="mb-8 text-sm text-slate-600">
          Sélectionnez votre fichier et envoyez-le à votre professeur.
        </p>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <SubmissionForm />
        </div>
      </div>
    </StudentGuard>
  );
}
