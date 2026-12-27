import { allQuestions, branches, examById, exams, questionById } from '../data/content'
import type { AppState, BranchScore, Exam, ExamResult, Question } from '../types'
import { isAnswered, isScored } from '../scoring/score'
import { dayKeyOffset, todayKey } from '../storage/store'

export interface Overview {
  totalQuestions: number
  answeredQuestions: number
  correctAnswers: number
  wrongAnswers: number
  accuracy: number
  completionPct: number
  completedExams: number
  totalExams: number
  streak: number
  todayAnswered: number
  goal: number
  goalPct: number
}

function answeredStatus(state: AppState, q: Question): 'none' | 'correct' | 'wrong' | 'written' {
  // الامتحان أو جلسة المراجعة — أي نشاط حقيقي يُحتسب
  const a =
    state.progress[q.examId]?.answers[q.id] ??
    state.progress['practice:' + q.examId]?.answers[q.id]
  if (!isAnswered(q, a)) return 'none'
  if (q.kind === 'written') return 'written'
  return a?.choice === q.answerKey ? 'correct' : 'wrong'
}

export function overview(state: AppState): Overview {
  let answered = 0
  let correct = 0
  let wrong = 0
  const scored = allQuestions.filter(isScored)
  for (const q of scored) {
    const s = answeredStatus(state, q)
    if (s === 'none') continue
    answered += 1
    if (s === 'correct') correct += 1
    if (s === 'wrong') wrong += 1
  }
  const attempted = correct + wrong
  const todayAnswered = state.daily[todayKey()]?.answered ?? 0
  return {
    totalQuestions: scored.length,
    answeredQuestions: answered,
    correctAnswers: correct,
    wrongAnswers: wrong,
    accuracy: attempted > 0 ? (correct / attempted) * 100 : 0,
    completionPct: scored.length ? (answered / scored.length) * 100 : 0,
    completedExams: new Set(state.history.map((h) => h.examId)).size,
    totalExams: exams.length,
    streak: computeStreak(state),
    todayAnswered,
    goal: state.goal,
    goalPct: state.goal > 0 ? Math.min(100, (todayAnswered / state.goal) * 100) : 0,
  }
}

export function computeStreak(state: AppState): number {
  let streak = 0
  let offset = (state.daily[todayKey()]?.answered ?? 0) > 0 ? 0 : -1
  while (true) {
    const key = dayKeyOffset(offset)
    const entry = state.daily[key]
    if (entry && entry.answered > 0) {
      streak += 1
      offset -= 1
    } else {
      break
    }
  }
  return streak
}

export function examProgressStats(exam: Exam, state: AppState) {
  const answers = {
    ...(state.progress['practice:' + exam.id]?.answers ?? {}),
    ...(state.progress[exam.id]?.answers ?? {}),
  }
  const questions = exam.questionIds.map((id) => questionById.get(id)!)
  const scored = questions.filter(isScored)
  const written = questions.filter((q) => !isScored(q))
  let answered = 0
  for (const q of scored) if (isAnswered(q, answers[q.id])) answered += 1
  const writtenAnswered = written.filter((q) => isAnswered(q, answers[q.id])).length
  const lastResult = latestResult(state, exam.id)
  return {
    total: scored.length,
    answered,
    completionPct: scored.length ? (answered / scored.length) * 100 : 0,
    writtenTotal: written.length,
    writtenAnswered,
    lastResult,
  }
}

export function latestResult(state: AppState, examId: string): ExamResult | undefined {
  return state.history.find((h) => h.examId === examId)
}

export function previousResults(state: AppState, examId: string, exceptId?: string): ExamResult[] {
  return state.history.filter((h) => h.examId === examId && h.id !== exceptId)
}

export interface BranchStat extends BranchScore {
  branch: string
  answered: number
  accuracy: number
}

export function branchStats(state: AppState, questionSet?: Question[]): BranchStat[] {
  const list = questionSet ?? allQuestions
  const map = new Map<string, BranchStat>()
  for (const q of list) {
    if (!isScored(q)) continue // التعبير مش داخل في أعمدة الفروع
    let entry = map.get(q.branch)
    if (!entry) {
      entry = { branch: q.branch, total: 0, correct: 0, wrong: 0, blank: 0, answered: 0, accuracy: 0 }
      map.set(q.branch, entry)
    }
    entry.total += 1
    const s = answeredStatus(state, q)
    if (s === 'none') {
      entry.blank += 1
    } else if (s === 'written') {
      entry.answered += 1
    } else if (s === 'correct') {
      entry.correct += 1
      entry.answered += 1
    } else {
      entry.wrong += 1
      entry.answered += 1
    }
  }
  for (const entry of map.values()) {
    const attempted = entry.correct + entry.wrong
    entry.accuracy = attempted > 0 ? (entry.correct / attempted) * 100 : 0
  }
  return branches.map((b) => map.get(b)).filter((b): b is BranchStat => !!b)
}

export function weakestBranches(state: AppState, count = 2): BranchStat[] {
  return branchStats(state)
    .filter((b) => b.correct + b.wrong > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, count)
}

export function strongestBranches(state: AppState, count = 2): BranchStat[] {
  return branchStats(state)
    .filter((b) => b.correct + b.wrong > 0)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, count)
}

export interface DailyPoint {
  key: string
  answered: number
  correct: number
}

export function dailySeries(state: AppState, days = 14): DailyPoint[] {
  const out: DailyPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKeyOffset(-i)
    const entry = state.daily[key]
    out.push({ key, answered: entry?.answered ?? 0, correct: entry?.correct ?? 0 })
  }
  return out
}

export function scoreSeries(state: AppState): { id: string; label: string; pct: number; at: number }[] {
  return [...state.history]
    .sort((a, b) => a.submittedAt - b.submittedAt)
    .map((h) => ({
      id: h.id,
      label: h.examTitle,
      pct: h.mcqTotal ? (h.correct / h.mcqTotal) * 100 : 0,
      at: h.submittedAt,
    }))
}

export function unresolvedMistakeQuestions(state: AppState): Question[] {
  return Object.entries(state.mistakes)
    .filter(([, v]) => !v.resolved)
    .map(([id]) => questionById.get(id))
    .filter((q): q is Question => !!q)
    .sort((a, b) => a.globalOrder - b.globalOrder)
}

export function favoriteQuestions(state: AppState): Question[] {
  return state.favorites
    .map((id) => questionById.get(id))
    .filter((q): q is Question => !!q)
    .sort((a, b) => a.globalOrder - b.globalOrder)
}

export function examAverage(state: AppState): number {
  if (!state.history.length) return 0
  const total = state.history.reduce(
    (acc, h) => acc + (h.mcqTotal ? (h.correct / h.mcqTotal) * 100 : 0),
    0,
  )
  return total / state.history.length
}

export function examTitle(id: string): string {
  return examById.get(id)?.title ?? id
}

export type QStatus = 'none' | 'correct' | 'wrong' | 'written'

export function questionStatus(state: AppState, q: Question): QStatus {
  return answeredStatus(state, q)
}

export function questionAnswer(state: AppState, q: Question) {
  return (
    state.progress[q.examId]?.answers[q.id] ??
    state.progress['practice:' + q.examId]?.answers[q.id]
  )
}

/* ============ متابعة ذكية ============ */

/** آخر محاولة مسلّمة في المنصة كلها */
export function lastAttempt(state: AppState): ExamResult | undefined {
  return [...state.history].sort((a, b) => b.submittedAt - a.submittedAt)[0]
}

/** كل محاولات امتحان واحد، الأحدث الأول */
export function attemptsOf(state: AppState, examId: string): ExamResult[] {
  return state.history
    .filter((h) => h.examId === examId)
    .sort((a, b) => b.submittedAt - a.submittedAt)
}

/** أفضل محاولة في امتحان (بالدرجة ثم الأحدث) */
export function bestResult(state: AppState, examId: string): ExamResult | undefined {
  const list = attemptsOf(state, examId)
  if (!list.length) return undefined
  return [...list].sort((a, b) => b.correct - a.correct || a.submittedAt - b.submittedAt)[0]
}

export function resultPct(r: ExamResult): number {
  return r.mcqTotal ? (r.correct / r.mcqTotal) * 100 : 0
}

/** حالة الامتحان للفهرست والفلاتر */
export type ExamStatus = 'new' | 'active' | 'submitted'

export function examStatus(state: AppState, examId: string): ExamStatus {
  if (state.history.some((h) => h.examId === examId)) return 'submitted'
  const p = state.progress[examId]
  if (p && Object.keys(p.answers ?? {}).length > 0) return 'active'
  return 'new'
}

export interface MistakeGroup {
  key: string
  lesson: string
  branch: string
  questions: Question[]
}

/** أخطاء لسه ما اتقنتش، مجمّعة حسب الدرس ونوع السؤال */
export function unresolvedMistakeGroups(state: AppState): MistakeGroup[] {
  const map = new Map<string, MistakeGroup>()
  for (const q of unresolvedMistakeQuestions(state)) {
    const lesson = q.lesson ?? q.branch
    const key = q.branch + '::' + lesson
    let group = map.get(key)
    if (!group) {
      group = { key, lesson, branch: q.branch, questions: [] }
      map.set(key, group)
    }
    group.questions.push(q)
  }
  return [...map.values()].sort((a, b) => b.questions.length - a.questions.length)
}

/* ============ المراجعة المتباعدة ============ */

export function dueReviewQuestions(state: AppState, now = Date.now()): Question[] {
  return Object.entries(state.reviews)
    .filter(([, r]) => r.dueAt <= now && r.box < 4)
    .map(([id]) => questionById.get(id))
    .filter((q): q is Question => !!q && q.kind !== 'written')
    .sort((a, b) => (state.reviews[a.id]?.dueAt ?? 0) - (state.reviews[b.id]?.dueAt ?? 0))
}

export function masteredQuestions(state: AppState): Question[] {
  return Object.entries(state.reviews)
    .filter(([, r]) => r.box >= 3)
    .map(([id]) => questionById.get(id))
    .filter((q): q is Question => !!q)
}

export interface ReviewSummary {
  due: number
  learning: number
  mastered: number
  tracked: number
}

export function reviewSummary(state: AppState, now = Date.now()): ReviewSummary {
  let due = 0
  let learning = 0
  let mastered = 0
  for (const r of Object.values(state.reviews)) {
    if (r.box >= 3) mastered += 1
    else if (r.dueAt <= now) due += 1
    else learning += 1
  }
  return { due, learning, mastered, tracked: Object.keys(state.reviews).length }
}
