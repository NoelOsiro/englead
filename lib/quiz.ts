export type QuizOption = { id: string; text: string }

export type QuizResultItem = {
  question_id: string
  correct: boolean
  correct_option_id?: string // only present when the quiz was passed
  explanation?: string | null // only present when the quiz was passed
}

// Shape returned by the submit_quiz RPC.
export type QuizResult = {
  score: number
  passed: boolean
  correct: number
  total: number
  pass_mark: number
  credited: boolean // true only the first time a course is passed
  results: QuizResultItem[]
}

// Options are stored either as [{ id, text }] or as plain strings. For plain
// strings the text itself is the option id (and the stored correct answer).
export function normalizeOptions(raw: unknown): QuizOption[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((o): QuizOption[] => {
    if (typeof o === "string") return [{ id: o, text: o }]
    if (o && typeof o === "object") {
      const r = o as Record<string, unknown>
      if (typeof r.id === "string" && typeof r.text === "string") return [{ id: r.id, text: r.text }]
    }
    return []
  })
}
