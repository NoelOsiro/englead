"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, Play } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface CardQuizClientProps {
  card: {
    id: string
    course_id: string
    title: string
    body_md: string
    estimated_minutes: number
    cpd_hours: number
  }
  questions: {
    id: string
    prompt: string
    options: unknown
    sort_order: number
  }[]
  isCardComplete?: boolean
  onCardComplete?: () => void
  userRole?: string
}

interface QuizOption {
  id: string
  text: string
}

interface QuestionResult {
  question_id: string
  correct: boolean
  correct_option_id?: string
  explanation?: string
}

interface SubmitQuizResponse {
  score: number
  passed: boolean
  correct: number
  total: number
  pass_mark: number
  credited: boolean
  results?: QuestionResult[]
}

export default function CardQuizClient({
  card,
  questions,
  isCardComplete = false,
  onCardComplete,
  userRole,
}: CardQuizClientProps) {
  const router = useRouter()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [rpcError, setRpcError] = useState<string | null>(null)
  const [result, setResult] = useState<SubmitQuizResponse | null>(null)

  const hasQuestions = questions.length > 0
  const safeIndex = hasQuestions
    ? Math.min(currentQuestionIndex, questions.length - 1)
    : 0
  const currentQuestion = hasQuestions ? questions[safeIndex] : undefined
  const isLast = hasQuestions && safeIndex === questions.length - 1

  const handleOptionSelect = useCallback(
    (optionId: string) => {
      if (!currentQuestion) return
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }))
    },
    [currentQuestion]
  )

  const handleNext = useCallback(() => {
    setCurrentQuestionIndex((prev) =>
      prev + 1 < questions.length ? prev + 1 : prev
    )
  }, [questions.length])

  const handleMarkComplete = useCallback(async () => {
    setActionBusy(true)
    setRpcError(null)
    setStatusMessage(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.rpc("mark_card_complete", {
        p_card_id: card.id,
      })
      if (error) {
        setRpcError(error.message)
        return
      }
      setStatusMessage("Card marked complete.")
      onCardComplete?.()
      router.refresh()
    } finally {
      setActionBusy(false)
    }
  }, [card.id, onCardComplete, router])

  const handleSubmitForReview = useCallback(async () => {
    setActionBusy(true)
    setRpcError(null)
    setStatusMessage(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.rpc("submit_content_for_review", {
        p_type: "card",
        p_id: card.id,
      })
      if (error) {
        setRpcError(error.message)
        return
      }
      setStatusMessage("Submitted for SME review.")
      router.refresh()
    } finally {
      setActionBusy(false)
    }
  }, [card.id, router])

  const handleReviewDecision = useCallback(
    async (decision: "approved" | "changes_requested") => {
      setActionBusy(true)
      setRpcError(null)
      setStatusMessage(null)
      try {
        const supabase = createClient()
        const { error } = await supabase.rpc("review_content", {
          p_type: "card",
          p_id: card.id,
          p_decision: decision,
          p_notes:
            decision === "changes_requested"
              ? "Please revise content before approval."
              : "Approved for pilot.",
        })
        if (error) {
          setRpcError(error.message)
          return
        }
        setStatusMessage(
          decision === "approved" ? "Card approved." : "Changes requested."
        )
        router.refresh()
      } finally {
        setActionBusy(false)
      }
    },
    [card.id, router]
  )

  const handleSubmitQuiz = useCallback(async () => {
    setSubmitting(true)
    setRpcError(null)
    setStatusMessage(null)
    const supabase = createClient()

    try {
      const p_answers = Object.entries(answers).map(([question_id, option_id]) => ({
        question_id,
        option_id,
      }))

      const { data, error } = await supabase.rpc("submit_quiz", {
        p_course_id: card.course_id,
        p_answers,
      })

      if (error) {
        setRpcError(error.message)
        return
      }

      const rpcData = data as unknown as SubmitQuizResponse
      setResult(rpcData)
      router.refresh()
    } catch (err) {
      setRpcError(
        err instanceof Error ? err.message : "Failed to submit quiz."
      )
    } finally {
      setSubmitting(false)
    }
  }, [card.course_id, answers, router])

  const handleRetake = useCallback(() => {
    setResult(null)
    setRpcError(null)
    setAnswers({})
    setCurrentQuestionIndex(0)
    router.refresh()
  }, [router])

  const paragraphs = card.body_md
    .split("\n\n")
    .filter((p) => p.trim().length > 0)

  const optionItems: QuizOption[] = Array.isArray(currentQuestion?.options)
    ? (currentQuestion.options as QuizOption[])
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <Link
          href="/dashboard/learn"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          ← Back to learning streams
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{card.title}</h1>
          <p className="text-muted-foreground">
            {card.estimated_minutes} min read • {card.cpd_hours} CPD hrs
          </p>
        </div>
      </div>

      {rpcError && (
        <p className="text-sm font-medium text-destructive">{rpcError}</p>
      )}
      {statusMessage && (
        <p className="text-sm font-medium text-emerald-600">{statusMessage}</p>
      )}

      {/* Card content */}
      <Card>
        <CardContent className="pt-6 prose prose-sm max-w-none">
          {paragraphs.map((p, i) => (
            <p key={i} className="mb-4 last:mb-0 text-foreground">
              {p}
            </p>
          ))}
        </CardContent>
        <CardFooter className="flex flex-wrap justify-between items-center gap-2 pt-4">
          {!isCardComplete && userRole === "member" ? (
            <Button
              type="button"
              onClick={handleMarkComplete}
              variant="outline"
              disabled={actionBusy || submitting}
            >
              <Play className="mr-2 h-4 w-4" />
              Mark Complete
            </Button>
          ) : isCardComplete ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              Card completed
            </span>
          ) : null}

          {userRole === "admin" && (
            <Button
              type="button"
              onClick={handleSubmitForReview}
              variant="outline"
              size="sm"
              disabled={actionBusy}
            >
              Submit for Review
            </Button>
          )}
        </CardFooter>
      </Card>

      {/* Reviewer/Admin content review controls */}
      {(userRole === "reviewer" || userRole === "admin") && (
        <Card>
          <CardHeader>
            <CardTitle>Content Review</CardTitle>
            <CardDescription>
              Approve or request changes for this card
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={() => handleReviewDecision("approved")}
                variant="default"
                size="sm"
                disabled={actionBusy}
              >
                Approve
              </Button>
              <Button
                type="button"
                onClick={() => handleReviewDecision("changes_requested")}
                variant="destructive"
                size="sm"
                disabled={actionBusy}
              >
                Request Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {result ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {result.passed ? "Quiz Passed" : "Quiz Not Passed"}
            </CardTitle>
            <CardDescription>
              {result.passed
                ? `You scored ${result.score.toFixed(0)}% (pass mark ${result.pass_mark}%)${
                    result.credited
                      ? " — CPD points credited to your ledger."
                      : " — already credited for this course."
                  }`
                : `You scored ${result.score.toFixed(0)}% (pass mark ${result.pass_mark}%). Reach the pass mark to earn CPD hours.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {result.passed && result.results && result.results.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">
                  Answer Review
                </h3>
                {result.results.map((item, idx) => (
                  <div
                    key={`${item.question_id}-${idx}`}
                    className="flex items-start gap-3 p-3 rounded-lg border border-muted/50 bg-muted/50"
                  >
                    <div className="shrink-0">
                      {item.correct ? (
                        <span className="text-emerald-600">✓</span>
                      ) : (
                        <span className="text-destructive">✗</span>
                      )}
                    </div>
                    <div className="flex-1 text-sm space-y-1">
                      <p className="text-foreground">
                        Question {idx + 1}:{" "}
                        {item.correct ? "Correct" : "Incorrect"}
                        {item.correct_option_id
                          ? ` (Answer: ${item.correct_option_id})`
                          : ""}
                      </p>
                      {item.explanation && (
                        <p className="text-xs text-muted-foreground">
                          {item.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {!result.passed && (
              <p className="text-sm text-muted-foreground">
                Try again to improve your score and earn CPD hours.
              </p>
            )}
          </CardContent>
          <CardFooter className="flex items-center justify-between gap-2">
            <Button type="button" onClick={handleRetake} variant="outline">
              <Clock className="mr-2 h-4 w-4" />
              Retake quiz
            </Button>
            <Link href="/dashboard/ledger">
              <Button type="button">View ledger</Button>
            </Link>
          </CardFooter>
        </Card>
      ) : hasQuestions && currentQuestion ? (
        <>
          <h2 className="text-lg font-semibold">Quiz</h2>
          <Card>
            <CardHeader>
              <CardTitle>
                Question {safeIndex + 1} of {questions.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground">{currentQuestion.prompt}</p>
              <div className="space-y-2">
                {optionItems.map((option) => (
                  <Button
                    key={option.id}
                    type="button"
                    variant={
                      answers[currentQuestion.id] === option.id
                        ? "default"
                        : "outline"
                    }
                    className="w-full text-left justify-start"
                    onClick={() => handleOptionSelect(option.id)}
                    disabled={submitting}
                  >
                    {option.text}
                  </Button>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              {safeIndex > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentQuestionIndex((p) => p - 1)}
                  disabled={submitting}
                >
                  Previous
                </Button>
              ) : (
                <div />
              )}
              {isLast ? (
                <Button
                  type="button"
                  onClick={handleSubmitQuiz}
                  disabled={submitting || !answers[currentQuestion.id]}
                >
                  {submitting ? "Submitting..." : "Submit Quiz"}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={submitting || !answers[currentQuestion.id]}
                >
                  Next
                </Button>
              )}
            </CardFooter>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            No quiz questions available for this course yet.
          </CardContent>
        </Card>
      )}
    </div>
  )
}