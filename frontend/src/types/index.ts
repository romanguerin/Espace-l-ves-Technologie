export interface ClassRoom {
  id: string;
  code: string;
  name: string;
  schoolYear: string;
  createdAt: string;
}

export interface Student {
  id: string;
  classId: string;
  firstName: string;
  lastName: string;
  email?: string;
}

export interface Course {
  id: string;
  classId: string;
  title: string;
  description: string;
  unlockDate: string;
  locked: boolean;
  resources: Resource[];
  schoolYear: string;
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  type: "link" | "file" | "video";
}

export interface Deadline {
  id: string;
  classId: string;
  courseId?: string;
  title: string;
  description?: string;
  dueDate: string;
  source: "ical" | "manual";
  icalUid?: string;
  schoolYear: string;
}

export interface Submission {
  id: string;
  studentId: string;
  studentName: string;
  studentIds: string[];
  studentNames: string;
  classId: string;
  courseId?: string;
  deadlineId?: string;
  assignmentTitle: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  submittedAt: string;
  schoolYear: string;
  comment?: string;
  grade?: string;
  onTime?: boolean;
}

export interface StudentSession {
  classId: string;
  classCode: string;
  className: string;
  studentId: string;
  studentName: string;
  schoolYear: string;
}

export interface ICalEvent {
  uid: string;
  title: string;
  description?: string;
  start: Date;
  end?: Date;
  location?: string;
}

export interface AppSettings {
  icalUrl?: string;
  lastIcalSync?: string;
  reminderHours?: number;
}
