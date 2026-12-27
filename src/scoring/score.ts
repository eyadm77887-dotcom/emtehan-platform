import type { AnswerState, BranchScore, Exam, ExamResult, Question } from '../types'

export type QuestionStatus = 'correct' | 'wrong' | 'blank' | 'written'

/**
 * السؤال المحسوب: الاختيار من متعدد بس.
 * التعبير اختياري — مش داخل في المجموع ولا النسبة ولا الدقة، ومش بيتحسب متروك.
 */
export function isScored(q: Question): boolean {
  return q.kind !== 'written'
}

export function isAnswered(q: Question, a?: AnswerState): boolean {
  if (!a) return false
  if (q.kind === 'written') return !!a.text && a.text.trim().length > 0
  return !!a.choice
}

/** تقييم سؤال واحد. المقالي لا يُصحَّح آليًا كصح/غلط. */
export function evaluate(q: Question, a?: AnswerState): QuestionStatus {
  if (q.kind === 'written') return 'written'
  if (!a || !a.choice) return 'blank'
  return a.choice === q.answerKey ? 'correct' : 'wrong'
}

export function isCorrect(q: Question, a?: AnswerState): boolean {
  return evaluate(q, a) === 'correct'
}

export interface ScoreSummary {
  mcqTotal: number
  correct: number
  wrong: number
  blank: number
  writtenTotal: number
  writtenAnswered: number
  accuracy: number
  scorePct: number
  branches: Record<string, BranchScore>
  perQuestion: ExamResult['perQuestion']
}

export function scoreQuestions(
  questions: Question[],
  answers: Record<string, AnswerState>,
): ScoreSummary {
  let correct = 0
  let wrong = 0
  let blank = 0
  let writtenTotal = 0
  let writtenAnswered = 0
  const branches: Record<string, BranchScore> = {}
  const perQuestion: ExamResult['perQuestion'] = {}

  for (const q of questions) {
    const a = answers[q.id]
    let b = branches[q.branch]
    if (!b) {
      b = { total: 0, correct: 0, wrong: 0, blank: 0 }
      branches[q.branch] = b
    }
    b.total += 1
    if (q.kind === 'written') {
      writtenTotal += 1
      if (isAnswered(q, a)) writtenAnswered += 1
      perQuestion[q.id] = { text: a?.text, status: 'written' }
      continue
    }
    const status = evaluate(q, a)
    if (status === 'correct') {
      correct += 1
      b.correct += 1
    } else if (status === 'wrong') {
      wrong += 1
      b.wrong += 1
    } else {
      blank += 1
      b.blank += 1
    }
    perQuestion[q.id] = { choice: a?.choice, status }
  }

  const mcqTotal = correct + wrong + blank
  const attempted = correct + wrong
  return {
    mcqTotal,
    correct,
    wrong,
    blank,
    writtenTotal,
    writtenAnswered,
    accuracy: attempted > 0 ? (correct / attempted) * 100 : 0,
    scorePct: mcqTotal > 0 ? (correct / mcqTotal) * 100 : 0,
    branches,
    perQuestion,
  }
}

export function buildResult(
  exam: Exam,
  questions: Question[],
  answers: Record<string, AnswerState>,
  elapsedSec: number,
): ExamResult {
  const summary = scoreQuestions(questions, answers)
  return {
    id: 'res-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
    examId: exam.id,
    examTitle: exam.title,
    submittedAt: Date.now(),
    elapsedSec,
    mcqTotal: summary.mcqTotal,
    correct: summary.correct,
    wrong: summary.wrong,
    blank: summary.blank,
    writtenTotal: summary.writtenTotal,
    writtenAnswered: summary.writtenAnswered,
    branches: summary.branches,
    perQuestion: summary.perQuestion,
  }
}

export function statusLabel(status: QuestionStatus): string {
  switch (status) {
    case 'correct':
      return 'صحيحة'
    case 'wrong':
      return 'خاطئة'
    case 'blank':
      return 'متروكة'
    default:
      return 'مقالي'
  }
}
