"use client"

import React, { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import type { Database } from "@/app/types/database.types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type CpdRuleOption = Pick<
  Database["public"]["Tables"]["cpd_rules"]["Row"],
  "activity_type" | "label" | "points_per_hour"
>

interface ManualCpdEntryFormProps {
  userId: string
  orgId: string
}

function todayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function ManualCpdEntryForm({ userId, orgId }: ManualCpdEntryFormProps) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [rules, setRules] = useState<CpdRuleOption[]>([])
  const [loadingRules, setLoadingRules] = useState(true)
  const [activityType, setActivityType] = useState("")
  const [title, setTitle] = useState("")
  const [hours, setHours] = useState("1")
  const [occurredOn, setOccurredOn] = useState(todayIsoDate())
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadRules() {
      setLoadingRules(true)
      const { data, error } = await supabase
        .from("cpd_rules")
        .select("activity_type, label, points_per_hour")
        .eq("active", true)
        .order("label", { ascending: true })

      if (!active) return

      if (error) {
        setErrorMsg(`Failed to load CPD activity rules: ${error.message}`)
        setLoadingRules(false)
        return
      }

      const items = data ?? []
      setRules(items)
      if (items.length > 0) {
        setActivityType((prev) => prev || items[0].activity_type)
      }
      setLoadingRules(false)
    }

    loadRules()
    return () => {
      active = false
    }
  }, [supabase])

  const selectedRule = rules.find((r) => r.activity_type === activityType)
  const parsedHours = Number(hours)
  const estimatedPoints =
    selectedRule && Number.isFinite(parsedHours) && parsedHours > 0
      ? (parsedHours * Number(selectedRule.points_per_hour)).toFixed(2)
      : "0.00"

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setErrorMsg("Enter an activity title.")
      return
    }
    if (!activityType) {
      setErrorMsg("Select an activity type.")
      return
    }
    if (!Number.isFinite(parsedHours) || parsedHours <= 0) {
      setErrorMsg("Enter hours greater than 0.")
      return
    }
    if (!occurredOn) {
      setErrorMsg("Select the date of the activity.")
      return
    }

    setSubmitting(true)

    const { error } = await supabase.from("cpd_ledger").insert({
      user_id: userId,
      org_id: orgId,
      activity_type: activityType,
      title: trimmedTitle,
      hours: parsedHours,
      source: "manual",
      occurred_on: occurredOn,
    })

    setSubmitting(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }

    setTitle("")
    setHours("1")
    setSuccessMsg("Logged as pending for review.")
    router.refresh()
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">Log Manual CPD Entry</CardTitle>
        <CardDescription>
          Manual entries start as pending until verified. Rate and points are calculated on the server.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 items-end">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-4">
            <Label htmlFor="cpd-title">Activity title</Label>
            <Input
              id="cpd-title"
              type="text"
              placeholder="e.g. FIDIC contract briefing"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-1.5 lg:col-span-3">
            <Label htmlFor="cpd-activity">Activity type</Label>
            <select
              id="cpd-activity"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              disabled={loadingRules || submitting || rules.length === 0}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {rules.length === 0 ? (
                <option value="">
                  {loadingRules ? "Loading rules..." : "No active rules"}
                </option>
              ) : (
                rules.map((rule) => (
                  <option key={rule.activity_type} value={rule.activity_type}>
                    {rule.label} ({Number(rule.points_per_hour)} pts/h)
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="cpd-hours">Hours</Label>
            <Input
              id="cpd-hours"
              type="number"
              step="0.25"
              min="0.25"
              max="200"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="cpd-date">Date</Label>
            <Input
              id="cpd-date"
              type="date"
              max={todayIsoDate()}
              value={occurredOn}
              onChange={(e) => setOccurredOn(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="lg:col-span-1 flex lg:justify-end">
            <Button
              type="submit"
              className="w-full lg:w-auto"
              disabled={submitting || loadingRules || !activityType}
            >
              {submitting ? "Saving..." : "Add"}
            </Button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Estimated credit: <strong className="font-medium text-foreground">{estimatedPoints} pts</strong>
          </span>
          {errorMsg && <span className="text-destructive">{errorMsg}</span>}
          {successMsg && <span className="text-foreground">{successMsg}</span>}
        </div>
      </CardContent>
    </Card>
  )
}
