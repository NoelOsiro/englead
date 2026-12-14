import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/service"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { course_id: string; card_id?: string; answers: Record<string, string> }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { course_id, card_id, answers } = body

  if (!course_id || !answers || typeof answers !== "object") {
    return NextResponse.json(
      { error: "course_id and answers are required" },
      { status: 400 }
    )
  }

  // Fetch course
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, org_id, title, pass_mark, cpd_hours, status")
    .eq("id", course_id)
    .single()

  if (courseError || !course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 })
  }

  if (course.status !== "approved") {
    return NextResponse.json(
      { error: "Course is not approved" },
      { status: 403 }
    )
  }

  // Fetch quiz questions for the course
  const { data: questions, error: questionsError } = await supabase
    .from("quiz_questions")
    .select("id, prompt, options, sort_order")
    .eq("course_id", course_id)
    .order("sort_order", { ascending: true })

  if (questionsError || !questions) {
    return NextResponse.json(
      { error: "Failed to load quiz questions" },
      { status: 500 }
    )
  }

  if (questions.length === 0) {
    return NextResponse.json(
      { error: "No quiz questions for this course" },
      { status: 400 }
    )
  }

  // Fetch correct answers
  const questionIds = questions.map((q) => q.id)
  const { data: correctAnswers, error: answersError } = await supabase
    .from("quiz_answers")
    .select("question_id, correct_option_id")
    .in("question_id", questionIds)

  if (answersError) {
    return NextResponse.json(
      { error: "Failed to load quiz answers" },
      { status: 500 }
    )
  }

  const correctMap = new Map(
    (correctAnswers ?? []).map((a) => [a.question_id, a.correct_option_id])
  )

  // Grade
  let score = 0
  const graded: Array<{ question_id: string; correct: boolean; selected: string }> = []
  for (const q of questions) {
    const selected = answers[q.id] ?? ""
    const correct = correctMap.get(q.id) ?? ""
    const isCorrect = selected === correct
    if (isCorrect) score += 1
    graded.push({ question_id: q.id, correct: isCorrect, selected })
  }

  const total = questions.length
  const percentage = total > 0 ? (score / total) * 100 : 0
  const passed = percentage >= course.pass_mark

  // Record attempt
  const orgId = course.org_id
  const { data: attempt, error: attemptError } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: user.id,
      org_id: orgId,
      course_id,
      answers: graded,
      score: percentage,
      passed,
    })
    .select()
    .single()

  if (attemptError) {
    return NextResponse.json(
      { error: "Failed to record quiz attempt", detail: attemptError.message },
      { status: 500 }
    )
  }

  if (!passed) {
    return NextResponse.json({
      passed: false,
      score: percentage,
      pass_mark: course.pass_mark,
      total,
      correct: score,
      attempt_id: attempt.id,
      graded,
    })
  }

  // Passed: credit CPD ledger
  const serviceClient = await createServiceClient()
  const today = new Date().toISOString().split("T")[0]

  // Determine source_ref and hours
  let sourceRef = course_id
  let hours = course.cpd_hours
  let title = course.title

  if (card_id) {
    const { data: card } = await supabase
      .from("cards")
      .select("id, title, cpd_hours")
      .eq("id", card_id)
      .eq("course_id", course_id)
      .single()
    if (card) {
      sourceRef = card.id
      hours = card.cpd_hours ?? course.cpd_hours
      title = card.title
    }
  }

  // Insert ledger entry (platform source). Duplicate guard in DB prevents
  // double-crediting for the same user + source_ref.
  const { error: ledgerError } = await serviceClient
    .from("cpd_ledger")
    .insert({
      user_id: user.id,
      org_id: orgId,
      activity_type: "course_completion",
      title: `Completed: ${title}`,
      hours,
      occurred_on: today,
      source: "platform",
      source_ref: sourceRef,
      notes: `Quiz attempt ${attempt.id} passed with ${percentage.toFixed(0)}%`,
    })

  if (ledgerError) {
    // Duplicate source_ref is expected on re-completion; treat as already credited
    const isDuplicate =
      ledgerError.message.includes("duplicate") ||
      ledgerError.message.includes("unique") ||
      ledgerError.code === "23505"

    if (isDuplicate) {
      return NextResponse.json({
        passed: true,
        score: percentage,
        pass_mark: course.pass_mark,
        total,
        correct: score,
        attempt_id: attempt.id,
        graded,
        ledger: "already_credited",
      })
    }

    return NextResponse.json(
      { error: "Failed to record CPD ledger entry", detail: ledgerError.message },
      { status: 500 }
    )
  }

  return NextResponse.json({
    passed: true,
    score: percentage,
    pass_mark: course.pass_mark,
    total,
    correct: score,
    attempt_id: attempt.id,
    graded,
    ledger: "credited",
  })
}
