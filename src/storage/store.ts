import { useSyncExternalStore } from 'react'
import type { AnswerState, AppState, ExamProgress, ExamResult, HighlightRange } from '../types'

const STORAGE_KEY = 'emtehan.v1'

const initialState: AppState = {
  version: 0,
  theme: 'light',
  goal: 20,
  fontSize: 16,
  qScale: 1,
  progress: {},
  history: [],
  favorites: [],
  mistakes: {},
  reviews: {},
  daily: {},
  highlights: {},
}

function load(): AppState {
  if (typeof localStorage === 'undefined') return { ...initialState }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...initialState }
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      ...initialState,
      ...parsed,
      progress: parsed.progress ?? {},
      history: parsed.history ?? [],
      favorites: parsed.favorites ?? [],
      mistakes: parsed.mistakes ?? {},
      reviews: parsed.reviews ?? {},
      daily: parsed.daily ?? {},
      highlights: parsed.highlights ?? {},
      qScale: typeof parsed.qScale === 'number' ? parsed.qScale : 1,
      version: 0,
    }
  } catch {
    return { ...initialState }
  }
}

let state: AppState = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* التخزين ممتلئ أو غير متاح — نستمر في الذاكرة */
  }
}

function emit() {
  listeners.forEach((l) => l())
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getState(): AppState {
  return state
}

export function setState(updater: (prev: AppState) => AppState) {
  state = { ...updater(state), version: state.version + 1 }
  persist()
  emit()
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState)
}

/* تواريخ */

export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return y + '-' + m + '-' + day
}

export function dayKeyOffset(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return todayKey(d)
}

/* إجراءات */

export function setTheme(theme: 'dark' | 'light') {
  setState((s) => ({ ...s, theme }))
}

export function setGoal(goal: number) {
  setState((s) => ({ ...s, goal: Math.max(5, Math.min(200, Math.round(goal))) }))
}

/** تكبير/تصغير خط السؤال داخل جلسة الحل */
export function setQScale(scale: number) {
  setState((s) => ({ ...s, qScale: Math.max(0.9, Math.min(1.45, Math.round(scale * 100) / 100)) }))
}

/** مؤقت اختياري للامتحان */
export function setTimer(examId: string, on: boolean, limitSec: number) {
  setState((s) => {
    const prev = s.progress[examId]
    if (!prev) return s
    return {
      ...s,
      progress: {
        ...s.progress,
        [examId]: {
          ...prev,
          timerOn: on,
          timerEndsAt: on ? Date.now() + limitSec * 1000 : undefined,
          updatedAt: Date.now(),
        },
      },
    }
  })
}

export function markInstructionsSeen(examId: string) {
  setState((s) => {
    const prev = s.progress[examId]
    if (!prev || prev.instructionsSeen) return s
    return {
      ...s,
      progress: { ...s.progress, [examId]: { ...prev, instructionsSeen: true, updatedAt: Date.now() } },
    }
  })
}

export function setFontSize(size: number) {
  setState((s) => ({ ...s, fontSize: Math.max(13, Math.min(24, Math.round(size))) }))
}

/** اسم صاحب الاستخدام — اختياري، بيتحفظ على الجهاز بس. */
export function setProfileName(name: string) {
  setState((s) => ({ ...s, profileName: name.slice(0, 40) }))
}

export function getProgress(examId: string): ExamProgress | undefined {
  return state.progress[examId]
}

export function ensureProgress(examId: string): ExamProgress {
  const existing = state.progress[examId]
  if (existing) return existing
  const now = Date.now()
  const fresh: ExamProgress = {
    examId,
    answers: {},
    currentIndex: 0,
    elapsedSec: 0,
    startedAt: now,
    updatedAt: now,
  }
  setState((s) => ({ ...s, progress: { ...s.progress, [examId]: fresh }, lastActiveExam: examId }))
  return fresh
}

function recordDaily(deltaAnswered: number, deltaCorrect: number) {
  const key = todayKey()
  setState((s) => {
    const prev = s.daily[key] ?? { answered: 0, correct: 0 }
    return {
      ...s,
      daily: {
        ...s.daily,
        [key]: { answered: prev.answered + deltaAnswered, correct: prev.correct + deltaCorrect },
      },
    }
  })
}

export interface AnswerOptions {
  countAttempt?: boolean
  correct?: boolean
}

export function setAnswer(
  examId: string,
  questionId: string,
  patch: Partial<AnswerState>,
  opts: AnswerOptions = {},
) {
  const prevAnswer = state.progress[examId]?.answers[questionId] ?? {}
  const nextChoice = patch.choice !== undefined ? patch.choice : prevAnswer.choice
  const nextText = patch.text !== undefined ? patch.text : prevAnswer.text
  const wasEmpty = !prevAnswer.choice && !(prevAnswer.text && prevAnswer.text.trim())
  const isFilled = !!nextChoice || !!(nextText && nextText.trim())
  const shouldCount = opts.countAttempt !== false && wasEmpty && isFilled

  setState((s) => {
    const prev =
      s.progress[examId] ??
      ({
        examId,
        answers: {},
        currentIndex: 0,
        elapsedSec: 0,
        startedAt: Date.now(),
        updatedAt: Date.now(),
      } as ExamProgress)
    const current = prev.answers[questionId] ?? {}
    const nextAnswer: AnswerState = { ...current, ...patch, answeredAt: Date.now() }
    const progress: ExamProgress = {
      ...prev,
      answers: { ...prev.answers, [questionId]: nextAnswer },
      updatedAt: Date.now(),
    }
    const mistakes = { ...s.mistakes }
    if (shouldCount && opts.correct !== undefined) {
      const prevMistake = mistakes[questionId]
      mistakes[questionId] = opts.correct
        ? { count: prevMistake?.count ?? 0, lastAt: Date.now(), resolved: true }
        : { count: (prevMistake?.count ?? 0) + 1, lastAt: Date.now(), resolved: false }
    }
    const isRealExam = !examId.includes(':')
    return {
      ...s,
      progress: { ...s.progress, [examId]: progress },
      mistakes,
      lastActiveExam: isRealExam ? examId : s.lastActiveExam,
    }
  })

  if (shouldCount) recordDaily(1, opts.correct ? 1 : 0)
}

/* ============ المراجعة المتباعدة ============ */

/** أيام الانتظار بعد كل صندوق إتقان */
export const REVIEW_DAYS = [0, 1, 3, 7, 16]
export const REVIEW_BOXES = REVIEW_DAYS.length
const DAY_MS = 86400000

export function recordReview(questionId: string, correct: boolean) {
  setState((s) => {
    const prev = s.reviews[questionId]
    const box = correct ? Math.min(REVIEW_BOXES - 1, (prev?.box ?? 0) + 1) : 0
    const dueAt = Date.now() + REVIEW_DAYS[box] * DAY_MS
    return {
      ...s,
      reviews: {
        ...s.reviews,
        [questionId]: {
          box,
          dueAt,
          lastAt: Date.now(),
          lapses: (prev?.lapses ?? 0) + (correct ? 0 : 1),
        },
      },
    }
  })
}

/** إرجاع سؤال للصفر من غير ما يتمسح سجله */
export function resetReview(questionId: string) {
  setState((s) => {
    const prev = s.reviews[questionId]
    if (!prev) return s
    return {
      ...s,
      reviews: {
        ...s.reviews,
        [questionId]: { ...prev, box: 0, dueAt: Date.now(), lastAt: Date.now() },
      },
    }
  })
}

/** محاولة في جلسة تدريب غير محفوظة */
export function recordAttempt(questionId: string, correct: boolean) {
  setState((s) => {
    const prevMistake = s.mistakes[questionId]
    return {
      ...s,
      mistakes: {
        ...s.mistakes,
        [questionId]: correct
          ? { count: prevMistake?.count ?? 0, lastAt: Date.now(), resolved: true }
          : { count: (prevMistake?.count ?? 0) + 1, lastAt: Date.now(), resolved: false },
      },
    }
  })
  recordDaily(1, correct ? 1 : 0)
}

export function setCurrentIndex(examId: string, index: number) {
  setState((s) => {
    const prev =
      s.progress[examId] ??
      ({
        examId,
        answers: {},
        currentIndex: 0,
        elapsedSec: 0,
        startedAt: Date.now(),
        updatedAt: Date.now(),
      } as ExamProgress)
    return {
      ...s,
      progress: {
        ...s.progress,
        [examId]: { ...prev, currentIndex: index, updatedAt: Date.now() },
      },
      lastActiveExam: examId.includes(':') ? s.lastActiveExam : examId,
    }
  })
}

export function setElapsed(examId: string, elapsedSec: number) {
  setState((s) => {
    const prev = s.progress[examId]
    if (!prev) return s
    return {
      ...s,
      progress: { ...s.progress, [examId]: { ...prev, elapsedSec, updatedAt: Date.now() } },
      lastActiveExam: examId.includes(':') ? s.lastActiveExam : examId,
    }
  })
}

export function submitResult(result: ExamResult) {
  setState((s) => {
    const prev = s.progress[result.examId]
    const mistakes = { ...s.mistakes }
    const reviews = { ...s.reviews }
    for (const [qid, entry] of Object.entries(result.perQuestion)) {
      if (entry.status === 'wrong') {
        reviews[qid] = { box: 0, dueAt: Date.now(), lastAt: Date.now(), lapses: (reviews[qid]?.lapses ?? 0) + 1 }
      } else if (entry.status === 'correct') {
        const prevReview = reviews[qid]
        if (prevReview) {
          const box = Math.min(REVIEW_BOXES - 1, prevReview.box + 1)
          reviews[qid] = {
            box,
            dueAt: Date.now() + REVIEW_DAYS[box] * DAY_MS,
            lastAt: Date.now(),
            lapses: prevReview.lapses,
          }
        }
      }
      if (entry.status === 'wrong') {
        mistakes[qid] = {
          count: (mistakes[qid]?.count ?? 0) + 1,
          lastAt: Date.now(),
          resolved: false,
        }
      } else if (entry.status === 'correct' && mistakes[qid]) {
        mistakes[qid] = { ...mistakes[qid], resolved: true, lastAt: Date.now() }
      }
    }
    return {
      ...s,
      history: [result, ...s.history],
      mistakes,
      reviews,
      progress: prev
        ? {
            ...s.progress,
            [result.examId]: { ...prev, submittedAt: result.submittedAt, updatedAt: Date.now() },
          }
        : s.progress,
    }
  })
}

export function resetExam(examId: string) {
  setState((s) => {
    const progress = { ...s.progress }
    delete progress[examId]
    return {
      ...s,
      progress,
      lastActiveExam: s.lastActiveExam === examId ? undefined : s.lastActiveExam,
    }
  })
}

export function toggleFavorite(questionId: string) {
  setState((s) => ({
    ...s,
    favorites: s.favorites.includes(questionId)
      ? s.favorites.filter((id) => id !== questionId)
      : [...s.favorites, questionId],
  }))
}

export function resolveMistake(questionId: string) {
  setState((s) => {
    const prev = s.mistakes[questionId]
    if (!prev) return s
    return { ...s, mistakes: { ...s.mistakes, [questionId]: { ...prev, resolved: true } } }
  })
}

export function clearMistakes() {
  setState((s) => ({ ...s, mistakes: {} }))
}

export function addHighlight(blockKey: string, range: HighlightRange) {
  if (range.end <= range.start) return
  setState((s) => {
    const prev = s.highlights[blockKey] ?? []
    const next = [...prev, range].sort((a, b) => a.start - b.start)
    const merged: HighlightRange[] = []
    for (const r of next) {
      const last = merged[merged.length - 1]
      if (last && r.start <= last.end) {
        merged[merged.length - 1] = { start: last.start, end: Math.max(last.end, r.end) }
      } else {
        merged.push({ ...r })
      }
    }
    return { ...s, highlights: { ...s.highlights, [blockKey]: merged } }
  })
}

export function clearPassageHighlights(passageId: string) {
  setState((s) => {
    const highlights: AppState['highlights'] = {}
    for (const [key, value] of Object.entries(s.highlights)) {
      if (!key.startsWith(passageId + ':')) highlights[key] = value
    }
    return { ...s, highlights }
  })
}

export function resetAll() {
  state = { ...initialState, version: state.version + 1 }
  persist()
  emit()
}

export function exportState(): string {
  return JSON.stringify(state, null, 2)
}
