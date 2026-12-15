import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import CardQuizClient from "@/components/card-quiz-client"
import { Database } from "@/app/types/database.types"

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"]

export default async function CardPage({
  params,
}: Readonly<{ params: { cardId: string } }>) {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const { data: card } = await supabase
    .from("cards")
    .select("id, course_id, title, body_md, estimated_minutes, cpd_hours")
    .eq("id", params.cardId)
    .single()

  if (!card) {
    redirect("/learn")
  }

  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("id, prompt, options, sort_order")
    .eq("course_id", card.course_id)
    .order("sort_order", { ascending: true })

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .single<ProfileRow>()

  const { data: progress } = await supabase
    .from("card_progress")
    .select("card_id")
    .eq("user_id", user.id)
    .eq("card_id", params.cardId)
    .maybeSingle()

  return (
    <CardQuizClient
      card={
        card as {
          id: string
          course_id: string
          title: string
          body_md: string
          estimated_minutes: number
          cpd_hours: number
        }
      }
      questions={
        (questions ?? []) as {
          id: string
          prompt: string
          options: unknown
          sort_order: number
        }[]
      }
      isCardComplete={!!progress}
      userRole={profile?.role}
    />
  )
}
