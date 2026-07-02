import type { ClassRoom, Course, Deadline, Student, Submission } from "@/types";

export const DEMO_CLASS: ClassRoom = {
  id: "demo-5a",
  code: "TECHNO-5A-2026",
  name: "Technologie 5ème A",
  schoolYear: "2025-2026",
  createdAt: new Date().toISOString(),
};

export const DEMO_STUDENTS: Student[] = [
  { id: "s1", classId: "demo-5a", firstName: "Léa", lastName: "Martin" },
  { id: "s2", classId: "demo-5a", firstName: "Hugo", lastName: "Bernard" },
  { id: "s3", classId: "demo-5a", firstName: "Emma", lastName: "Dubois" },
  { id: "s4", classId: "demo-5a", firstName: "Lucas", lastName: "Petit" },
  { id: "s5", classId: "demo-5a", firstName: "Chloé", lastName: "Moreau" },
];

const now = new Date();
const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

export const DEMO_COURSES: Course[] = [
  {
    id: "c1",
    classId: "demo-5a",
    title: "Introduction à la programmation",
    description:
      "Découverte des algorithmes et premiers pas avec Scratch.",
    unlockDate: yesterday.toISOString(),
    locked: false,
    schoolYear: "2025-2026",
    resources: [
      {
        id: "r1",
        title: "Fiche de cours – Algorithmes",
        url: "#",
        type: "link",
      },
    ],
  },
  {
    id: "c2",
    classId: "demo-5a",
    title: "Conception 3D avec Tinkercad",
    description: "Modélisation d'objets simples en trois dimensions.",
    unlockDate: inSevenDays.toISOString(),
    locked: true,
    schoolYear: "2025-2026",
    resources: [],
  },
];

export const DEMO_DEADLINES: Deadline[] = [
  {
    id: "d1",
    classId: "demo-5a",
    courseId: "c1",
    title: "Rendu – Exercices Scratch",
    description: "Exporter votre projet Scratch (.sb3)",
    dueDate: inThreeDays.toISOString(),
    source: "ical",
    icalUid: "demo-event-1",
    schoolYear: "2025-2026",
  },
  {
    id: "d2",
    classId: "demo-5a",
    title: "Rendu – Fiche technique",
    description: "Document PDF de 1 page maximum",
    dueDate: inSevenDays.toISOString(),
    source: "manual",
    schoolYear: "2025-2026",
  },
];

export const DEMO_SUBMISSIONS: Submission[] = [
  {
    id: "sub1",
    studentId: "s1",
    studentName: "Léa Martin",
    studentIds: ["s1"],
    studentNames: "Léa Martin",
    classId: "demo-5a",
    courseId: "c1",
    deadlineId: "d1",
    assignmentTitle: "Rendu – Exercices Scratch",
    fileName: "projet-scratch-lea.sb3",
    fileUrl: "#",
    fileSize: 245000,
    submittedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    schoolYear: "2024-2025",
    comment: "Très bon travail, continuez ainsi !",
    grade: "16/20",
    onTime: true,
  },
];

export const isDemoMode = (): boolean =>
  !process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY === "demo";
