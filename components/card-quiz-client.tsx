"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, Play } from "lucide-react"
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

interface GradedAnswer {
  question_id: string
  correct: boolean
  selected: string | null
  correct_option_id: string | null
  explanation: string | null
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
  const [result, setResult] = useState<{
    passed: boolean
    score: number
    total: number
    graded: GradedAnswer[]
    _rpcError?: string
  } | null>(null)

  const currentQuestion = questions[currentQuestionIndex]
  const isLast = currentQuestionIndex === questions.length - 1

  const handleOptionSelect = useCallback((optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }))
  }, [currentQuestion.id])

  const handleNext = useCallback(() => {
    setCurrentQuestionIndex((prev) =>
      prev + 1 < questions.length ? prev + 1 : prev
    )
  }, [questions.length])

  const handleSubmitQuiz = useCallback(async () => {
    setSubmitting(true)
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
        setResult({
          passed: false,
          score: 0,
          total: questions.length,
          graded: [],
        })
        // Store the error message for display
        setResult((prev) => ({
          ...prev!,
          _rpcError: error.message,
        }))
        return
      }

      const rpcData = data as unknown as {
        passed: boolean
        score: number
        total: number
        correct: number
        graded?: GradedAnswer[]
        credited?: string
      }

      setResult({
        passed: rpcData.passed,
        score: rpcData.score,
        total: rpcData.total,
        graded: rpcData.graded ?? [],
      })
    } catch {
      setResult({
        passed: false,
        score: 0,
        total: questions.length,
        graded: [],
      })
    } finally {
      setSubmitting(false)
    }
  }, [card.course_id, answers, questions.length])

  const paragraphs = card.body_md.split("\n\n").filter((p) => p.trim().length > 0)

  const rpcError = result?._rpcError ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <Link href={`/learn`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
          ← Back to courses
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{card.title}</h1>
          <p className="text-muted-foreground">
            {card.estimated_minutes} min read • {card.cpd_hours} CPD hrs
          </p>
        </div>
      </div>

      {/* Card content */}
      <Card>
        <CardContent className="prose prose-sm max-w-none">
          {paragraphs.map((p, i) => (
            <p key={i} className="mb-4 text-foreground">{p}</p>
          ))}
        </CardContent>
        <CardFooter className="flex justify-between items-center pt-4">
          {!isCardComplete && userRole !== "reviewer" && userRole !== "admin" ? (
            <Button
              onClick={async () => {
                const supabase = createClient()
                await supabase.rpc("mark_card_complete", { p_card_id: card.id })
                onCardComplete?.()
              }}
              variant="outline"
              disabled={submitting}
            >
              <Play className="mr-2 h-4 w-4" />
              Mark Complete
            </Button>
          ) : null}
          {userRole === "reviewer" || userRole === "admin" ? (
            <Button
              onClick={async () => {
                const supabase = createClient()
                await supabase.rpc("submit_content_for_review", {
                  p_id: card.id,
                  p_type: "card",
                })
              }}
              variant="outline"
              size="sm"
            >
              Submit for Review
            </Button>
          ) : null}
        </CardFooter>
      </Card>

      {/* Reviewer/Admin content review controls */}
      {(userRole === "reviewer" || userRole === "admin") && (
        <Card>
          <CardHeader>
            <CardTitle>Content Review</CardTitle>
            <CardDescription>
              Approve or request changes to this draft card
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Button
                onClick={async () => {
                  const supabase = createClient()
                  await supabase.rpc("review_content", {
                    p_id: card.id,
                    p_type: "card",
                    p_decision: "approved",
                  })
                }}
                variant="default"
                size="sm"
              >
                Approve
              </Button>
              <Button
                onClick={async () => {
                  const supabase = createClient()
                  await supabase.rpc("review_content", {
                    p_id: card.id,
                    p_type: "card",
                    p_decision: "changes_requested",
                    p_notes: "Please revise content before approval.",
                  })
                }}
                variant="destructive"
                size="sm"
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
            {rpcError && (
              <CardDescription className="text-destructive">
                {rpcError}
              </CardDescription>
            )}
            <CardDescription>
              {result.passed
                ? `You scored ${result.score.toFixed(0)}% — CPD credited.`
                : `You scored ${result.score.toFixed(0)}%. Reach the pass mark to earn CPD hours.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {result.passed && result.graded?.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">Answer Review</h3>
                {result.graded.map((g) => (
                  <div
                    key={g.question_id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-muted/50 bg-muted/50"
                  >
                    <div className="shrink-0">
                      {g.correct ? (
                        <span className="text-green-600">✓</span>
                      ) : (
                        <span className="text-destructive">✗</span>
                      )}
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="text-foreground">
                        {g.correct_option_id
                          ? `Selected: ${g.selected} — Correct: ${g.correct_option_id}`
                          : `Selected: ${g.selected ?? "none"}`}
                      </p>
                      {g.explanation && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {g.explanation}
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
          <CardFooter>
            <div className="flex items-center justify-between">
              <Button onClick={() => router.refresh()} variant="outline">
                <Clock className="mr-2 h-4 w-4" />
                Retake quiz
              </Button>
              <Link href="/dashboard/ledger">
                <Button>View ledger</Button>
              </Link>
            </div>
          </CardFooter>
        </Card>
      ) : (
        <>
          <h2 className="text-lg font-semibold mb-4">Quiz</h2>
          <Card>
            <CardHeader>
              <CardTitle>
                Question {currentQuestionIndex + 1} of {questions.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground">{currentQuestion.prompt}</p>
              <div className="space-y-2">
                {(Array.isArray(currentQuestion.options)
                  ? (currentQuestion.options as QuizOption[])
                  : []
                ).map((option) => (
                  <Button
                    key={option.id}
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
              {currentQuestionIndex > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestionIndex((p) => p - 1)}
                  disabled={submitting}
                >
                  Previous
                </Button>
              )}
              {isLast ? (
                <Button
                  onClick={handleSubmitQuiz}
                  disabled={
                    submitting ||
                    !answers[currentQuestion.id]
                  }
                >
                  {submitting ? "Submitting..." : "Submit Quiz"}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={
                    submitting ||
                    !answers[currentQuestion.id]
                  }
                >
                  Next
                </Button>
              )}
            </CardFooter>
          </Card>
        </>
      )}
    </div>
  )
}
