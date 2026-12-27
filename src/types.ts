// أنواع البيانات — المحتوى الخام كما استُخرج من الكتاب، والأنواع المُطبَّعة للاستخدام في الواجهة.

export interface RawOption {
  key: string
  text: string
}

export interface RawQuestion {
  id: string
  number: string
  text: string
  options: RawOption[]
  answer_key: string
  explanation: string | null
  needs_review: boolean
  page: number
}

export interface RawPassage {
  text: string
  page_start: number
  page_end: number
}

export interface RawSection {
  type: string
  lesson: string | null
  passage: RawPassage | null
  questions: RawQuestion[]
}

export interface RawExam {
  id: string
  number: number
  title: string
  page_start: number
  page_end: number
  sections: RawSection[]
}

export interface RawReviewFlag {
  page: number
  exam: number
  question: number
  issue: string
}

export interface RawContent {
  meta: { title: string; grade: string; term: string; year: string; source_pages: number }
  exams: RawExam[]
  review_flags: RawReviewFlag[]
}

export interface Option {
  key: string
  text: string
}

export type QuestionKind = 'mcq' | 'written'

export interface Question {
  id: string
  examId: string
  examNumber: number
  examTitle: string
  sectionIndex: number
  branch: string
  lesson: string | null
  passageId: string | null
  number: string
  order: number // ترتيب السؤال داخل الامتحان (0-based)
  globalOrder: number // ترتيب السؤال في المنصة كلها (0-based)
  text: string
  options: Option[]
  answerKey: string
  explanation: string | null
  needsReview: boolean
  page: number
  kind: QuestionKind
  hasModelAnswer: boolean
}

/** سطر داخل القطعة: نص عادي، أو بيت شعري بشطرين (صدر / عجز). */
export interface PassageLine {
  type: 'prose' | 'verse'
  blocks: string[]
}

export interface Passage {
  id: string
  examId: string
  examTitle: string
  sectionIndex: number
  branch: string
  lesson: string | null
  text: string
  pageStart: number
  pageEnd: number
  lines: PassageLine[]
  isPoem: boolean
}

export interface Section {
  index: number
  branch: string
  lesson: string | null
  passageId: string | null
  questionIds: string[]
}

export interface Exam {
  id: string
  number: number
  title: string
  pageStart: number
  pageEnd: number
  sections: Section[]
  questionIds: string[]
}

export interface AnswerState {
  choice?: string
  text?: string
  flagged?: boolean
  answeredAt?: number
}

export interface ExamProgress {
  examId: string
  answers: Record<string, AnswerState>
  currentIndex: number
  elapsedSec: number
  startedAt: number
  updatedAt: number
  submittedAt?: number
  /** شاشة التعليمات اتشافت قبل كده */
  instructionsSeen?: boolean
  /** مؤقت اختياري: بيشتغل لو الطالب فعّله */
  timerOn?: boolean
  /** آخر لحظة للمؤقت (timestamp) */
  timerEndsAt?: number
}

export interface BranchScore {
  total: number
  correct: number
  wrong: number
  blank: number
}

export interface ExamResult {
  id: string
  examId: string
  examTitle: string
  submittedAt: number
  elapsedSec: number
  mcqTotal: number
  correct: number
  wrong: number
  blank: number
  writtenTotal: number
  writtenAnswered: number
  branches: Record<string, BranchScore>
  perQuestion: Record<string, { choice?: string; text?: string; status: 'correct' | 'wrong' | 'blank' | 'written' }>
}

/** حالة المراجعة المتباعدة لسؤال */
export interface ReviewState {
  box: number
  dueAt: number
  lastAt: number
  lapses: number
}

export interface HighlightRange {
  start: number
  end: number
}

export interface AppState {
  version: number
  theme: 'dark' | 'light'
  goal: number
  fontSize: number
  /** مقياس خط السؤال داخل جلسة الحل (١ = عادي) */
  qScale: number
  progress: Record<string, ExamProgress>
  history: ExamResult[]
  favorites: string[]
  mistakes: Record<string, { count: number; lastAt: number; resolved: boolean }>
  reviews: Record<string, ReviewState>
  daily: Record<string, { answered: number; correct: number }>
  highlights: Record<string, HighlightRange[]>
  lastActiveExam?: string
  profileName?: string
}
