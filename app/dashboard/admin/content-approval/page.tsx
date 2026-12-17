"use client"

import { useCallback, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Info } from "lucide-react"

type ContentAwaitingReviewItem = {
  target_type: string
  target_id: string
  target_title: string | null
  target_status: string | null
  created_at: string | null
  org_id: string
}

type ContentReviewQueueItem = {
  target_id: string
  target_type: string
  decision: string | null
  notes: string | null
  reviewed_at: string | null
  reviewer_name: string | null
  target_title: string | null
  target_status: string | null
}

function statusBadge(status: string | null) {
  switch (status) {
    case "approved": return "default"
    case "in_review": return "secondary"
    case "draft": return "outline"
    default: return "outline"
  }
}

function typeLabel(type: string) {
  switch (type) {
    case "stream": return "Stream"
    case "course": return "Course"
    case "card": return "Card"
    default: return type
  }
}

export default function ContentApprovalQueue() {
  const [awaiting, setAwaiting] = useState<ContentAwaitingReviewItem[]>([])
  const [reviewed, setReviewed] = useState<ContentReviewQueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({})

    const supabase = createClient()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabaseAny = supabase as any
      const [awaitingRes, reviewedRes] = await Promise.all([
        supabaseAny.from("content_awaiting_review").select("*").order("created_at", { ascending: false }),
        supabaseAny.from("content_review_queue").select("*").order("reviewed_at", { ascending: false }),
      ])

      if (awaitingRes.error) {
        setError(awaitingRes.error.message)
      } else {
        setAwaiting((awaitingRes.data ?? []) as unknown as ContentAwaitingReviewItem[])
      }

      if (reviewedRes.error) {
        // Non-fatal - just log
      } else {
        setReviewed((reviewedRes.data ?? []) as unknown as ContentReviewQueueItem[])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const handleSubmitForReview = async (targetType: string, targetId: string) => {
    setSubmitting((prev) => ({ ...prev, [targetId]: true }))
    try {
      const { error } = await supabase.rpc("submit_content_for_review", {
        p_id: targetId,
        p_type: targetType,
      })
      if (error) {
        setError(error.message)
      } else {
        await loadData()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      const nextSubmitting = { ...submitting }
      delete nextSubmitting[targetId]
      setSubmitting(nextSubmitting)
    }
  }

  const handleReview = async (
    targetType: string,
    targetId: string,
    decision: "approved" | "changes_requested",
    notes: string
  ) => {
    setSubmitting((prev) => ({ ...prev, [targetId]: true }))
    try {
      const { error } = await supabase.rpc("review_content", {
        p_id: targetId,
        p_type: targetType,
        p_decision: decision,
        p_notes: notes || undefined,
      })
      if (error) {
        setError(error.message)
      } else {
        await loadData()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      const nextSubmitting = { ...submitting }
      delete nextSubmitting[targetId]
      setSubmitting(nextSubmitting)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Content Approval Queue</h1>
          <p className="text-muted-foreground">
            Review draft content and verify CPD entries
          </p>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">Loading review queue...</p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mb-2" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {!loading && (
        <>
          {/* Items Awaiting Review */}
          <Card>
            <CardHeader>
              <CardTitle>Items Awaiting Review</CardTitle>
              <CardDescription>
                Draft content submitted for review but not yet actioned
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-center">Type</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Submitted</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {awaiting.length > 0 ? (
                      awaiting.map((item) => (
                        <TableRow key={`${item.target_type}-${item.target_id}`}>
                          <TableCell>
                            <div className="font-medium">{item.target_title ?? "Untitled"}</div>
                            <p className="text-xs text-muted-foreground">{typeLabel(item.target_type)}</p>
                          </TableCell>
                          <TableCell className="text-center text-sm capitalize">
                            {item.target_type}
                          </TableCell>
                          <TableCell className="text-center text-sm">
                            <Badge variant={statusBadge(item.target_status)}>
                              {item.target_status ?? "draft"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center text-sm">
                            {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={submitting[item.target_id]}
                              onClick={() => handleSubmitForReview(item.target_type, item.target_id)}
                            >
                              {submitting[item.target_id] ? "Submitting..." : "Submit for Review"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          {error ? <span>Error loading review queue: {error}</span> : <span>No items awaiting review.</span>}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Review Actions (Admin/Reviewer) */}
          <Card>
            <CardHeader>
              <CardTitle>Review Content Item</CardTitle>
              <CardDescription>
                Approve or request changes to submitted content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {awaiting.map((item) => (
                  <Card key={`${item.target_type}-${item.target_id}`} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <div className="flex-1">
                          <h4 className="font-medium">{item.target_title ?? "Untitled"}</h4>
                          <p className="text-xs text-muted-foreground">
                            {typeLabel(item.target_type)} • {item.target_type}
                          </p>
                        </div>
                        <Badge variant={statusBadge(item.target_status)} className="shrink-0">
                          {item.target_status ?? "draft"}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleReview(item.target_type, item.target_id, "approved", "")}
                          disabled={submitting[item.target_id]}
                        >
                          {submitting[item.target_id] ? "..." : "Approve"}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleReview(item.target_type, item.target_id, "changes_requested", "")}
                          disabled={submitting[item.target_id]}
                        >
                          {submitting[item.target_id] ? "..." : "Request Changes"}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                {awaiting.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Info className="h-6 w-6 mx-auto mb-2" />
                    <p>No items pending review.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Review History */}
          {reviewed.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Review History</CardTitle>
                <CardDescription>Previously reviewed content items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead className="text-center">Type</TableHead>
                        <TableHead className="text-center">Decision</TableHead>
                        <TableHead className="text-center">Reviewer</TableHead>
                        <TableHead className="text-center">Reviewed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reviewed.map((item) => (
                        <TableRow key={`${item.target_type}-${item.target_id}-${item.reviewed_at}`}>
                          <TableCell className="font-medium">{item.target_title ?? "Untitled"}</TableCell>
                          <TableCell className="text-center text-sm capitalize">{item.target_type}</TableCell>
                          <TableCell className="text-center text-sm">
                            <Badge variant={item.decision === "approved" ? "default" : "destructive"}>
                              {item.decision ?? "—"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center text-sm">{item.reviewer_name ?? "—"}</TableCell>
                          <TableCell className="text-center text-sm">
                            {item.reviewed_at ? new Date(item.reviewed_at).toLocaleDateString() : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
