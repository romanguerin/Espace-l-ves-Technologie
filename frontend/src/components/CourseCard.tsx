import type { Course } from "@/types";

interface CourseCardProps {
  course: Course;
  visible: boolean;
}

export default function CourseCard({ course, visible }: CourseCardProps) {
  const unlockDate = new Date(course.unlockDate).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (!visible) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 opacity-70">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium text-slate-500">{course.title}</p>
            <p className="mt-1 text-sm text-slate-400">
              Contenu verrouillé — disponible à partir du {unlockDate}
            </p>
          </div>
          <span className="rounded-full bg-slate-200 px-2 py-1 text-xs text-slate-600">
            🔒 Verrouillé
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{course.title}</h3>
          <p className="mt-2 text-sm text-slate-600">{course.description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
          Débloqué
        </span>
      </div>
      {course.resources.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3">
          {course.resources.map((resource) => (
            <li key={resource.id}>
              {resource.url && resource.url !== "#" ? (
                <a
                  href={resource.url}
                  className="text-sm text-tech-600 hover:underline"
                >
                  📎 {resource.title}
                </a>
              ) : (
                <span className="text-sm text-slate-600">
                  📎 {resource.title}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
