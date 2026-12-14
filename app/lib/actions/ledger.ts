"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

export async function createLedgerEntry(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/sign-in")
  }

  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("org_id")
    .eq("user_id", user.id)
    .single()

  if (!profile) {
    redirect("/dashboard?error=Profile not found")
  }

  const activityType = formData.get("activity_type") as string
  const hours = Number(formData.get("hours"))
  const occurredOn = formData.get("occurred_on") as string
  const notes = (formData.get("notes") as string) || null

  const { data: rule } = await (supabase as any)
    .from("cpd_rules")
    .select("label, points_per_hour")
    .eq("activity_type", activityType)
    .eq("active", true)
    .single()

  const insert = {
    user_id: user.id,
    org_id: profile.org_id,
    activity_type: activityType,
    title: rule?.label ?? activityType,
    hours: hours,
    occurred_on: occurredOn,
    notes: notes,
    source: "manual",
  }

  const { error } = await (supabase as any)
    .from("cpd_ledger")
    .insert(insert)

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath("/dashboard")
  redirect("/dashboard")
}
