"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, RotateCcw, Trophy, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ProgressRing } from "@/components/progress-ring"
import { createClient } from "@/lib/supabase/client"
import { normalizeOptions, type QuizResult } from "@/lib/quiz"
import { cn } from "@/lib/utils"

type Question = { id: string; prompt: string; options: unknown; sort_order: number }

export default function CourseQuiz({
  courseId,
  questions,
  passMark,
  alreadyPassed,
}: Readonly<{ courseId: string; questions: Question[]; passMark: number; alreadyPassed: boolean }>) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<QuizResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const total = questions.length
  const q = questions[step]
  const isLast = step === total - 1
  const answeredCount = questions.filter((x) => answers[x.id]).length

  async function submit() {
    setSubmitting(true)
    setError(null)
    const supabase = createClient()
    const p_answers = questions.map((x) => ({ question_id: x.id, option_id: answers[x.id] }))
    const { data, error } = await supabase.rpc("submit_quiz", { p_course_id: courseId, p_answers })
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    const r = data as unknown as QuizResult
    setResult(r)
    if (r.passed) router.refresh()
  }

  function retry() {
    setAnswers({})
    setResult(null)
    setError(null)
    setStep(0)
  }

  if (result) {
    return (
      <Card className="overflow-hidden">
        <div
          className={cn(
            "flex flex-col items-center gap-4 px-6 py-10 text-center",
            result.passed ? "bg-success/10" : "bg-muted/50"
          )}
        >
          <ProgressRing value={result.score} size={128} stroke={10} tone={result.passed ? "success" : "primary"} label={`Score ${Math.round(result.score)} percent`}>
            <span className="text-3xl font-semibold tabular-nums">{Math.round(result.score)}%</span>
            <span className="text-xs text-muted-foreground">{result.correct}/{result.total} correct</span>
          </ProgressRing>
          <div className="space-y-1">
            <h3 className="flex items-center justify-center gap-2 text-xl font-semibold">
              {result.passed && <Trophy className="h-5 w-5 text-success" />}
              {result.passed ? "You passed" : "Not quite there yet"}
            </h3>
            <p role="status" className="max-w-md text-sm text-muted-foreground">
              {result.passed
                ? result.credited
                  ? "Your CPD hours have been added to your ledger."
                  : "CPD for this course was already credited, so there is no new credit."
                : `You need ${result.pass_mark}% to pass. Review the cards and try again.`}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={retry}>
              <RotateCcw className="mr-2 h-4 w-4" />
              {result.passed ? "Retake" : "Try again"}
            </Button>
            {result.credited && (
              <Button asChild>
                <Link href="/dashboard/ledger">View ledger</Link>
              </Button>
            )}
          </div>
        </div>

        <CardContent className="space-y-3 p-6">
          <h4 className="text-sm font-medium">Answer review</h4>
          {questions.map((x, i) => {
            const graded = result.results.find((r) => r.question_id === x.id)
            const options = normalizeOptions(x.options)
            const chosen = options.find((o) => o.id === answers[x.id])
            const correctOpt = options.find((o) => o.id === graded?.correct_option_id)
            return (
              <div key={x.id} className="flex gap-3 rounded-lg border border-border p-3 text-sm">
                <span
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    graded?.correct ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"
                  )}
                  aria-label={graded?.correct ? "Correct" : "Incorrect"}
                >
                  {graded?.correct ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="font-medium">{i + 1}. {x.prompt}</p>
                  <p className="text-muted-foreground">Your answer: {chosen?.text ?? "No answer"}</p>
                  {result.passed && !graded?.correct && correctOpt && (
                    <p className="text-success">Correct answer: {correctOpt.text}</p>
                  )}
                  {graded?.explanation && <p className="text-xs text-muted-foreground">{graded.explanation}</p>}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    )
  }

  if (!q) return null
  const options = normalizeOptions(q.options)

  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Question {step + 1} of {total}</span>
            <span>
              {alreadyPassed ? "Already passed, no extra credit. " : ""}Pass mark {passMark}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
          </div>
        </div>

        <fieldset className="space-y-4" disabled={submitting}>
          <legend className="text-lg font-semibold leading-snug">{q.prompt}</legend>
          <div className="space-y-2.5">
            {options.map((o, n) => {
              const selected = answers[q.id] === o.id
              return (
                <label
                  key={o.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all",
                    "focus-within:ring-2 focus-within:ring-ring",
                    selected ? "border-primary bg-primary/10 shadow-xs" : "border-border hover:border-primary/40 hover:bg-muted/60"
                  )}
                >
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={o.id}
                    checked={selected}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: o.id }))}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                      selected ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                    )}
                  >
                    {String.fromCharCode(65 + n)}
                  </span>
                  <span className="leading-snug">{o.text}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || submitting}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          {isLast ? (
            <Button onClick={submit} disabled={answeredCount < total || submitting}>
              {submitting ? "Submitting..." : "Submit quiz"}
            </Button>
          ) : (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!answers[q.id]}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
