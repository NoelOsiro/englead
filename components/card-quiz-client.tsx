"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock } from "lucide-react"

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
}

export default function CardQuizClient({
  card,
  questions,
}: CardQuizClientProps) {
  const router = useRouter()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{
    passed: boolean
    score: number
    total: number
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
    try {
      const res = await fetch("/api/quiz-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: card.course_id,
          card_id: card.id,
          answers,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setResult({ passed: false, score: 0, total: questions.length })
        return
      }
      setResult({
        passed: data.passed,
        score: data.score,
        total: data.total,
      })
    } catch {
      setResult({ passed: false, score: 0, total: questions.length })
    } finally {
      setSubmitting(false)
    }
  }, [card.course_id, card.id, answers, questions.length])

  const paragraphs = card.body_md.split("\n\n").filter((p) => p.trim().length > 0)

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
            <p key={i} className="mb-4 text-foreground">
              {p}
            </p>
          ))}
        </CardContent>
      </Card>

      {result ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {result.passed ? "Quiz Passed" : "Quiz Not Passed"}
            </CardTitle>
            <CardDescription>
              {result.passed
                ? `You scored ${result.score.toFixed(0)}% and earned ${card.cpd_hours} CPD hours.`
                : `You scored ${result.score.toFixed(0)}%. Reach the pass mark to earn CPD hours.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Button onClick={() => router.refresh()} variant="outline">
                <Clock className="mr-2 h-4 w-4" />
                Retake quiz
              </Button>
              <Link href="/dashboard/ledger">
                <Button>View ledger</Button>
              </Link>
            </div>
          </CardContent>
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
                  ? (currentQuestion.options as string[])
                  : []
                ).map((option, i) => (
                  <Button
                    key={i}
                    variant={
                      answers[currentQuestion.id] === option
                        ? "default"
                        : "outline"
                    }
                    className="w-full text-left justify-start"
                    onClick={() => handleOptionSelect(option)}
                    disabled={submitting}
                  >
                    {option}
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
                  disabled={submitting || !answers[currentQuestion.id]}
                >
                  {submitting ? "Submitting..." : "Submit Quiz"}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={submitting || !answers[currentQuestion.id]}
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
