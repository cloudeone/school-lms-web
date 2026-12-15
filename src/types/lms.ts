export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  nis: string | null;
  nip: string | null;
  phone: string | null;
  avatarPath: string | null;
  classId: string | null;
  majorId: string | null;
  class?: { id: string; name: string; gradeLevel: number } | null;
  major?: { id: string; code: string; name: string } | null;
}

export interface MajorItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  _count?: { classes: number; profiles: number; subjects: number };
}

export interface SchoolClassItem {
  id: string;
  name: string;
  gradeLevel: number;
  majorId: string;
  academicYearId: string;
  major?: { id: string; code: string; name: string };
  academicYear?: { id: string; name: string; isActive: boolean };
  _count?: { students: number; courses: number };
}

export interface AcademicYearItem {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  semesters?: SemesterItem[];
  _count?: { classes: number; courses: number };
}

export interface SemesterItem {
  id: string;
  academicYearId: string;
  name: 'GANJIL' | 'GENAP';
  startDate: string;
  endDate: string;
  isActive: boolean;
  academicYear?: { id: string; name: string; isActive: boolean };
}

export interface SubjectSummary {
  id: string;
  code: string;
  name: string;
  description: string | null;
  gradeLevel: number | null;
  isActive?: boolean;
  major: { id: string; code: string; name: string } | null;
  availableCourseCount?: number;
  accessedCourseCount?: number;
  isInMyPool?: boolean;
  subjectTeachers?: Array<{
    id?: string;
    teacher: { id: string; fullName: string; email?: string; nip?: string | null };
  }>;
  _count?: { courses: number };
}

export interface CourseItem {
  id: string;
  title: string;
  description: string | null;
  subjectId: string;
  teacherId: string;
  classId: string;
  majorId: string;
  kkm: number;
  isPublished: boolean;
  hasAccess?: boolean;
  accessedAt?: string | null;
  subject?: { id: string; code: string; name: string };
  teacher?: { id: string; fullName: string; email?: string; nip?: string | null };
  class?: { id: string; name: string; gradeLevel?: number };
  major?: { id: string; code: string; name: string };
  academicYear?: { id: string; name: string };
  semester?: { id: string; name: string };
  _count?: {
    studentAccesses?: number;
    materials?: number;
    assignments?: number;
    exams?: number;
  };
}

export interface LearningMaterialItem {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  content: string | null;
  filePath: string | null;
  fileName: string | null;
  orderIndex: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt: string | null;
  isCompleted?: boolean;
}

export interface AssignmentItem {
  id: string;
  courseId: string;
  title: string;
  instructions: string;
  dueAt: string;
  maxScore: number;
  allowLate: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  course?: { id: string; title: string; subject?: { name: string } };
  _count?: { submissions: number };
  submission?: {
    id: string;
    answerText: string | null;
    attachmentPath: string | null;
    attachmentName: string | null;
    status: 'SUBMITTED' | 'LATE' | 'GRADED' | 'RETURNED';
    score: number | string | null;
    feedback: string | null;
    isGradePublished: boolean;
    submittedAt: string;
  } | null;
}

export interface ExamItem {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  isScorePublished: boolean;
  course?: { id: string; title: string; subject?: { name: string } };
  _count?: { questions: number; attempts?: number };
  attempt?: {
    id: string;
    status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'TIMED_OUT';
    startedAt: string;
    expiresAt: string;
    submittedAt: string | null;
    rawScore: number | string | null;
    maxScore: number | string | null;
    percentageScore: number | string | null;
  } | null;
}

export interface GradeRow {
  courseId: string;
  courseTitle: string;
  subject: { id: string; code: string; name: string };
  teacher: { id: string; fullName: string };
  kkm: number;
  assignmentAverage: number | null;
  examAverage: number | null;
  meetsAssignmentKkm: boolean | null;
  meetsExamKkm: boolean | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  targetRole: Role | null;
  course: { id: string; title: string } | null;
  sender: { id: string; fullName: string; role: Role } | null;
  createdAt: string;
  isRead: boolean;
}
