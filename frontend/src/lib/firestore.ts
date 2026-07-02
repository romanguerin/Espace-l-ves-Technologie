import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  addDoc,
  setDoc,
  orderBy,
  type DocumentData,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getFirebaseDb, getFirebaseStorage, isDemoMode } from "./firebase";
import {
  DEMO_CLASS,
  DEMO_COURSES,
  DEMO_DEADLINES,
  DEMO_STUDENTS,
  DEMO_SUBMISSIONS,
} from "./demo-data";
import type {
  ClassRoom,
  Course,
  Deadline,
  Student,
  Submission,
  StudentSession,
} from "@/types";

function mapClass(id: string, data: DocumentData): ClassRoom {
  return {
    id,
    code: data.code,
    name: data.name,
    schoolYear: data.schoolYear,
    createdAt: data.createdAt,
  };
}

function mapStudent(id: string, data: DocumentData): Student {
  return {
    id,
    classId: data.classId,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
  };
}

function mapCourse(id: string, data: DocumentData): Course {
  return {
    id,
    classId: data.classId,
    title: data.title,
    description: data.description,
    unlockDate: data.unlockDate,
    locked: data.locked ?? true,
    resources: data.resources ?? [],
    schoolYear: data.schoolYear,
  };
}

function mapDeadline(id: string, data: DocumentData): Deadline {
  return {
    id,
    classId: data.classId,
    courseId: data.courseId,
    title: data.title,
    description: data.description,
    dueDate: data.dueDate,
    source: data.source,
    icalUid: data.icalUid,
    schoolYear: data.schoolYear,
  };
}

function mapSubmission(id: string, data: DocumentData): Submission {
  const studentIds: string[] =
    data.studentIds ?? (data.studentId ? [data.studentId] : []);
  const studentNames: string =
    data.studentNames ?? data.studentName ?? "";

  return {
    id,
    studentId: data.studentId,
    studentName: data.studentName,
    studentIds,
    studentNames,
    classId: data.classId,
    courseId: data.courseId,
    deadlineId: data.deadlineId,
    assignmentTitle: data.assignmentTitle,
    fileName: data.fileName,
    fileUrl: data.fileUrl,
    fileSize: data.fileSize,
    submittedAt: data.submittedAt,
    schoolYear: data.schoolYear,
    comment: data.comment,
    grade: data.grade,
    onTime: data.onTime,
  };
}

export async function validateClassCode(
  code: string,
): Promise<ClassRoom | null> {
  const normalized = code.trim().toUpperCase();

  if (isDemoMode()) {
    return normalized === DEMO_CLASS.code ? DEMO_CLASS : null;
  }

  const db = getFirebaseDb();
  if (!db) return null;

  const q = query(
    collection(db, "classes"),
    where("code", "==", normalized),
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  const docSnap = snapshot.docs[0];
  return mapClass(docSnap.id, docSnap.data());
}

export async function getStudentsByClass(classId: string): Promise<Student[]> {
  if (isDemoMode()) {
    return DEMO_STUDENTS.filter((s) => s.classId === classId);
  }

  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "students"),
    where("classId", "==", classId),
    orderBy("lastName"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapStudent(d.id, d.data()));
}

export async function authenticateStudent(
  classRoom: ClassRoom,
  studentId: string,
): Promise<StudentSession | null> {
  const students = await getStudentsByClass(classRoom.id);
  const student = students.find((s) => s.id === studentId);
  if (!student) return null;

  return {
    classId: classRoom.id,
    classCode: classRoom.code,
    className: classRoom.name,
    studentId: student.id,
    studentName: `${student.firstName} ${student.lastName}`,
    schoolYear: classRoom.schoolYear,
  };
}

export async function getCoursesForClass(classId: string): Promise<Course[]> {
  if (isDemoMode()) {
    return DEMO_COURSES.filter((c) => c.classId === classId);
  }

  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "courses"),
    where("classId", "==", classId),
    orderBy("unlockDate"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapCourse(d.id, d.data()));
}

export async function getVisibleCourses(classId: string): Promise<Course[]> {
  const courses = await getCoursesForClass(classId);
  const now = new Date();
  return courses.filter((c) => !c.locked || new Date(c.unlockDate) <= now);
}

export async function getDeadlinesForClass(classId: string): Promise<Deadline[]> {
  if (isDemoMode()) {
    return DEMO_DEADLINES.filter((d) => d.classId === classId);
  }

  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "deadlines"),
    where("classId", "==", classId),
    orderBy("dueDate"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDeadline(d.id, d.data()));
}

export async function getUpcomingDeadlines(classId: string): Promise<Deadline[]> {
  const deadlines = await getDeadlinesForClass(classId);
  const now = new Date();
  return deadlines
    .filter((d) => new Date(d.dueDate) >= now)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export async function getSubmissionsByStudent(
  studentId: string,
  classCode?: string,
): Promise<Submission[]> {
  if (isDemoMode()) {
    return DEMO_SUBMISSIONS.filter(
      (s) => s.studentIds.includes(studentId) || s.studentId === studentId,
    );
  }

  if (typeof window !== "undefined" && classCode) {
    const params = new URLSearchParams({ studentId, classCode });
    const res = await fetch(`/api/student/submissions?${params}`);
    if (!res.ok) return [];
    const data = (await res.json()) as Submission[];
    return data;
  }

  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "submissions"),
    where("studentIds", "array-contains", studentId),
    orderBy("submittedAt", "desc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapSubmission(d.id, d.data()));
}

export async function getAllSubmissionsForClass(
  classId: string,
): Promise<Submission[]> {
  if (isDemoMode()) {
    return DEMO_SUBMISSIONS.filter((s) => s.classId === classId);
  }

  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "submissions"),
    where("classId", "==", classId),
    orderBy("submittedAt", "desc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapSubmission(d.id, d.data()));
}

export interface SubmitAssignmentInput {
  session: StudentSession;
  assignmentTitle: string;
  deadlineId?: string;
  courseId?: string;
  file: File;
  additionalStudentIds?: string[];
}

export async function submitAssignment(
  input: SubmitAssignmentInput,
): Promise<Submission> {
  const {
    session,
    assignmentTitle,
    deadlineId,
    courseId,
    file,
    additionalStudentIds = [],
  } = input;
  const submittedAt = new Date().toISOString();

  const classStudents = await getStudentsByClass(session.classId);
  const extraIds = additionalStudentIds.filter(
    (id) => id && id !== session.studentId,
  );
  const studentIds = [session.studentId, ...extraIds];
  const studentNames = studentIds
    .map((id) => {
      if (id === session.studentId) return session.studentName;
      const student = classStudents.find((s) => s.id === id);
      return student ? `${student.firstName} ${student.lastName}` : null;
    })
    .filter(Boolean)
    .join(", ");

  let deadline: Deadline | undefined;
  if (deadlineId) {
    const deadlines = await getDeadlinesForClass(session.classId);
    deadline = deadlines.find((d) => d.id === deadlineId);
  }

  const onTime = deadline
    ? new Date(submittedAt) <= new Date(deadline.dueDate)
    : true;

  if (isDemoMode()) {
    const submission: Submission = {
      id: `demo-${Date.now()}`,
      studentId: session.studentId,
      studentName: session.studentName,
      studentIds,
      studentNames,
      classId: session.classId,
      courseId,
      deadlineId,
      assignmentTitle,
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
      fileSize: file.size,
      submittedAt,
      schoolYear: session.schoolYear,
      onTime,
    };
    DEMO_SUBMISSIONS.unshift(submission);
    return submission;
  }

  const storage = getFirebaseStorage();
  const db = getFirebaseDb();
  if (!storage || !db) {
    throw new Error("Firebase non configuré");
  }

  const path = `submissions/${session.classId}/${session.studentId}/${Date.now()}_${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const fileUrl = await getDownloadURL(storageRef);

  const docRef = await addDoc(collection(db, "submissions"), {
    studentId: session.studentId,
    studentName: session.studentName,
    studentIds,
    studentNames,
    classId: session.classId,
    courseId: courseId || null,
    deadlineId: deadlineId || null,
    assignmentTitle,
    fileName: file.name,
    fileUrl,
    fileSize: file.size,
    submittedAt,
    schoolYear: session.schoolYear,
    onTime,
  });

  return mapSubmission(docRef.id, {
    studentId: session.studentId,
    studentName: session.studentName,
    studentIds,
    studentNames,
    classId: session.classId,
    courseId,
    deadlineId,
    assignmentTitle,
    fileName: file.name,
    fileUrl,
    fileSize: file.size,
    submittedAt,
    schoolYear: session.schoolYear,
    onTime,
  });
}

export async function importStudentsToClass(
  classId: string,
  students: { firstName: string; lastName: string; email?: string }[],
): Promise<number> {
  if (isDemoMode()) {
    return students.length;
  }

  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase non configuré");

  let count = 0;
  for (const student of students) {
    const id = `${classId}_${student.lastName}_${student.firstName}`
      .toLowerCase()
      .replace(/\s+/g, "-");
    await setDoc(doc(db, "students", id), {
      classId,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email || null,
    });
    count++;
  }
  return count;
}

export async function createClass(
  code: string,
  name: string,
  schoolYear: string,
): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase non configuré");

  const docRef = await addDoc(collection(db, "classes"), {
    code: code.trim().toUpperCase(),
    name,
    schoolYear,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function getClassById(classId: string): Promise<ClassRoom | null> {
  if (isDemoMode()) {
    return classId === DEMO_CLASS.id ? DEMO_CLASS : null;
  }

  const db = getFirebaseDb();
  if (!db) return null;

  const docSnap = await getDoc(doc(db, "classes", classId));
  if (!docSnap.exists()) return null;
  return mapClass(docSnap.id, docSnap.data());
}
