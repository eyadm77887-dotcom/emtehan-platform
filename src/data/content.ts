import raw from './content.json'
import type {
  Exam,
  Option,
  Passage,
  PassageLine,
  Question,
  RawContent,
  RawReviewFlag,
  Section,
} from '../types'

const content = raw as unknown as RawContent

export const META = content.meta
export const REVIEW_FLAGS: RawReviewFlag[] = content.review_flags

/** ترتيب الفروع كما طُلب في الواجهة — تُعرض فقط الفروع الموجودة فعلاً في البيانات. */
const BRANCH_ORDER = ['قراءة', 'نصوص', 'قصة', 'أدب', 'بلاغة', 'نحو', 'تعبير', 'كتابة']

const VERSE_SEPARATOR = ' ... '

function toLines(text: string): PassageLine[] {
  const rawLines = text.split('\n')
  return rawLines
    .map((l) => l.replace(/\s+$/, ''))
    .filter((l) => l.trim().length > 0)
    .map<PassageLine>((line) => {
      if (line.includes(VERSE_SEPARATOR)) {
        const parts = line.split(VERSE_SEPARATOR).map((p) => p.trim())
        if (parts.length >= 2) {
          return { type: 'verse', blocks: [parts[0], parts.slice(1).join(VERSE_SEPARATOR)] }
        }
      }
      return { type: 'prose', blocks: [line.trim()] }
    })
}

export const exams: Exam[] = []
export const passages: Passage[] = []
export const allQuestions: Question[] = []
export const questionById = new Map<string, Question>()
export const passageById = new Map<string, Passage>()
export const examById = new Map<string, Exam>()

let globalCounter = 0

for (const rawExam of content.exams) {
  const exam: Exam = {
    id: rawExam.id,
    number: rawExam.number,
    title: rawExam.title,
    pageStart: rawExam.page_start,
    pageEnd: rawExam.page_end,
    sections: [],
    questionIds: [],
  }

  rawExam.sections.forEach((rawSection, sectionIndex) => {
    let passageId: string | null = null
    if (rawSection.passage) {
      passageId = `${rawExam.id}-s${sectionIndex + 1}`
      const lines = toLines(rawSection.passage.text)
      const passage: Passage = {
        id: passageId,
        examId: rawExam.id,
        examTitle: rawExam.title,
        sectionIndex,
        branch: rawSection.type,
        lesson: rawSection.lesson,
        text: rawSection.passage.text,
        pageStart: rawSection.passage.page_start,
        pageEnd: rawSection.passage.page_end,
        lines,
        isPoem: lines.some((l) => l.type === 'verse'),
      }
      passages.push(passage)
      passageById.set(passage.id, passage)
    }

    const section: Section = {
      index: sectionIndex,
      branch: rawSection.type,
      lesson: rawSection.lesson,
      passageId,
      questionIds: [],
    }

    rawSection.questions.forEach((rawQ, i) => {
      const options: Option[] = rawQ.options.map((o) => ({ key: o.key, text: o.text }))
      const kind = options.length > 0 ? 'mcq' : 'written'
      const question: Question = {
        id: rawQ.id,
        examId: rawExam.id,
        examNumber: rawExam.number,
        examTitle: rawExam.title,
        sectionIndex,
        branch: rawSection.type,
        lesson: rawSection.lesson,
        passageId,
        number: rawQ.number,
        order: i,
        globalOrder: globalCounter++,
        text: rawQ.text,
        options,
        answerKey: rawQ.answer_key,
        explanation: rawQ.explanation,
        needsReview: rawQ.needs_review,
        page: rawQ.page,
        kind,
        hasModelAnswer: kind === 'written' ? rawQ.answer_key.trim() !== 'متروك للطالب' : true,
      }
      allQuestions.push(question)
      questionById.set(question.id, question)
      section.questionIds.push(question.id)
      exam.questionIds.push(question.id)
    })

    exam.sections.push(section)
  })

  exams.push(exam)
  examById.set(exam.id, exam)
}

export const TOTAL_QUESTIONS = allQuestions.length
/** التعبير اختياري: بيتحسب لوحده ومش داخل في أي مجموع أو نسبة */
export const WRITTEN_QUESTIONS = allQuestions.filter((q) => q.kind === 'written').length
export const SCORED_QUESTIONS = TOTAL_QUESTIONS - WRITTEN_QUESTIONS

export const branches: string[] = Array.from(new Set(allQuestions.map((q) => q.branch))).sort(
  (a, b) => {
    const ia = BRANCH_ORDER.indexOf(a)
    const ib = BRANCH_ORDER.indexOf(b)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  },
)

export const lessons: string[] = Array.from(
  new Set(allQuestions.map((q) => q.lesson).filter((l): l is string => !!l)),
)

export function getExam(id: string | undefined): Exam | undefined {
  return id ? examById.get(id) : undefined
}

export function getQuestion(id: string): Question | undefined {
  return questionById.get(id)
}

export function getPassage(id: string | null | undefined): Passage | undefined {
  return id ? passageById.get(id) : undefined
}

export function questionsOfExam(examId: string): Question[] {
  const exam = examById.get(examId)
  if (!exam) return []
  return exam.questionIds.map((id) => questionById.get(id)!).filter(Boolean)
}

export function questionsOfPassage(passageId: string): Question[] {
  return allQuestions.filter((q) => q.passageId === passageId)
}

export function questionTypeLabel(q: Question): string {
  return q.kind === 'mcq' ? 'اختيار من متعدد' : 'مقالي'
}
