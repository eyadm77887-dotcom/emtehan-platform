import raw from './explanations.json'

/**
 * شرح الإجابات — ملف منفصل عن نصوص الأسئلة الأصلية.
 * مفيش هنا أي شرح متألّف: اللي موجود إما شرح مطبوع في الكتاب نفسه،
 * أو ملاحظة على طباعة/ضبط السؤال مسجّلة أثناء النقل.
 */
export interface ExplanationEntry {
  why?: string
  whyWrong?: Record<string, string>
  rule?: string
  example?: string
  source?: string
}

interface ExplanationFile {
  meta: { source: string; policy: string }
  items: Record<string, ExplanationEntry>
  notes: Record<string, string>
}

const file = raw as unknown as ExplanationFile

export const EXPLANATION_META = file.meta
export const EXPLAINED_COUNT = Object.keys(file.items).length

export function explanationFor(questionId: string): ExplanationEntry | undefined {
  return file.items[questionId]
}

export function noteFor(questionId: string): string | undefined {
  return file.notes[questionId]
}

export function hasExplanation(questionId: string): boolean {
  return !!file.items[questionId]?.why
}
