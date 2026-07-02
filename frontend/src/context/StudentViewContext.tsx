"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type StudentView = "accueil" | "soumettre" | "profil";

interface StudentViewContextValue {
  view: StudentView;
  setView: (view: StudentView) => void;
}

const StudentViewContext = createContext<StudentViewContextValue | null>(null);

export function StudentViewProvider({ children }: { children: ReactNode }) {
  const [view, setViewState] = useState<StudentView>("accueil");

  const setView = useCallback((newView: StudentView) => {
    setViewState(newView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const value = useMemo(() => ({ view, setView }), [view, setView]);

  return (
    <StudentViewContext.Provider value={value}>
      {children}
    </StudentViewContext.Provider>
  );
}

export function useStudentView() {
  const context = useContext(StudentViewContext);
  if (!context) {
    throw new Error(
      "useStudentView doit être utilisé dans StudentViewProvider",
    );
  }
  return context;
}
