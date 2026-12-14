"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/sign-in")
  }

  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .single()

  if (!profile) {
    redirect("/dashboard?error=Profile not found")
  }

  const updates = {
    org_id: profile.org_id,
    user_id: user.id,
    full_name: formData.get("full_name") as string || null,
    reg_no: formData.get("reg_no") as string || null,
    discipline: formData.get("discipline") as string || null,
    grade: formData.get("grade") as string || null,
    updated_at: new Date().toISOString(),
  }

  const { error } = await (supabase as any)
    .from("profiles")
    .upsert(updates)

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath("/dashboard")
  redirect("/dashboard")
}
