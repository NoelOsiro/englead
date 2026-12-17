"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

function field(formData: FormData, key: string, max: number) {
  const value = String(formData.get(key) ?? "").trim().slice(0, max)
  return value || null
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/sign-in")

  const full_name = field(formData, "full_name", 120)
  if (!full_name) redirect("/dashboard/profile?error=" + encodeURIComponent("Full name is required"))

  // Members may only change these four columns (enforced by the database).
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name,
      reg_no: field(formData, "reg_no", 60),
      discipline: field(formData, "discipline", 80),
      grade: field(formData, "grade", 80),
    })
    .eq("user_id", user.id)

  if (error) redirect(`/dashboard/profile?error=${encodeURIComponent(error.message)}`)

  revalidatePath("/dashboard", "layout")
  redirect("/dashboard/profile?saved=1")
}
