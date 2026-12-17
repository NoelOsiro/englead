"use client"

import { useCallback, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { AlertTriangle, Info } from "lucide-react"

type PendingCpdEntry = {
  id: string
  user_id: string
  full_name: string | null
  reg_no: string | null
  title: string | null
  activity_type: string | null
  category: string | null
  hours: number
  points: number | null
  source: string
  source_ref: string | null
  occurred_on: string
  created_at: string
  notes: string | null
}

export default function LedgerVerification() {
  const [entries, setEntries] = useState<PendingCpdEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})

  const supabase = createClient()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabaseAny = supabase as any
      const { data, error } = await supabaseAny
        .from("pending_cpd_entries")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setEntries((data ?? []) as unknown as PendingCpdEntry[])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }  }, [supabase])

  const handleVerify = async (
    entryId: string,
    decision: "verified" | "rejected",
    note: string
  ) => {
    setSubmitting((prev) => ({ ...prev, [entryId]: true }))
    try {
      const { error } = await supabase.rpc("verify_cpd_entry", {
        entry_id: entryId,
        decision,
        note: note || undefined,
      })
      if (error) {
        setError(error.message)
      } else {
        await loadData()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      const nextSaving = { ...submitting }
      delete nextSaving[entryId]
      setSubmitting(nextSaving)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Ledger Verification</h1>
          <p className="text-muted-foreground">
            Verify or reject pending CPD ledger entries
          </p>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">Loading pending entries...</p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mb-2" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {!loading && (
        <Card>
          <CardHeader>
            <CardTitle>Pending CPD Entries</CardTitle>
            <CardDescription>
              Entries awaiting verification by an admin or reviewer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead className="text-left">Title</TableHead>
                    <TableHead className="text-center">Activity</TableHead>
                    <TableHead className="text-center">Hours</TableHead>
                    <TableHead className="text-center">Points</TableHead>
                    <TableHead className="text-center">Source</TableHead>
                    <TableHead className="text-center">Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.length > 0 ? (
                    entries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>
                          <div className="font-medium">{entry.full_name ?? "Unnamed"}</div>
                          {entry.reg_no && <p className="text-xs text-muted-foreground">Reg. {entry.reg_no}</p>}
                        </TableCell>
                        <TableCell className="font-medium text-sm">{entry.title}</TableCell>
                        <TableCell className="text-center text-sm capitalize">
                          {entry.activity_type ?? "—"}
                        </TableCell>
                        <TableCell className="text-center text-sm tabular-nums">
                          {entry.hours.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-center text-sm tabular-nums">
                          {Number(entry.points ?? 0).toFixed(1)}
                        </TableCell>
                        <TableCell className="text-center text-sm capitalize">
                          {entry.source}
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {new Date(entry.occurred_on).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
                            <Input
                              value={notes[entry.id] ?? ""}
                              onChange={(e) => setNotes((prev) => ({ ...prev, [entry.id]: e.target.value }))}
                              placeholder="Note (optional)"
                              className="text-xs h-7 w-full sm:w-32"
                              disabled={submitting[entry.id]}
                            />
                            <div className="flex gap-1 mt-1 sm:mt-0">
                              <Button
                                variant="default"
                                size="sm"
                                disabled={submitting[entry.id]}
                                onClick={() => handleVerify(entry.id, "verified", notes[entry.id] ?? "")}
                              >
                                {submitting[entry.id] ? "..." : "Verify"}
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={submitting[entry.id]}
                                onClick={() => handleVerify(entry.id, "rejected", notes[entry.id] ?? "")}
                              >
                                {submitting[entry.id] ? "..." : "Reject"}
                              </Button>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {error ? (
                          <span>Error loading entries: {error}</span>
                        ) : (
                          <>
                            <Info className="h-5 w-5 mb-1" />
                            <p>No pending CPD entries to verify.</p>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
