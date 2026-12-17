"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export default function CardActions({
  cardId,
  approved,
  complete,
  prevHref,
  nextHref,
  courseHref,
}: Readonly<{
  cardId: string
  approved: boolean
  complete: boolean
  prevHref: string | null
  nextHref: string | null
  courseHref: string
}>) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const destination = nextHref ?? courseHref
  const finishLabel = nextHref ? "Next card" : "Finish cards"

  async function completeAndContinue() {
    if (!complete) {
      setBusy(true)
      setError(null)
      const { error } = await createClient().rpc("mark_card_complete", { p_card_id: cardId })
      setBusy(false)
      if (error) {
        setError(error.message)
        return
      }
    }
    router.push(destination)
    router.refresh()
  }

  return (
    <div className="space-y-3 border-t border-border pt-6">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {prevHref ? (
          <Button asChild variant="ghost">
            <Link href={prevHref}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Link>
          </Button>
        ) : (
          <Button asChild variant="ghost">
            <Link href={courseHref}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Course
            </Link>
          </Button>
        )}

        {approved ? (
          <Button onClick={completeAndContinue} disabled={busy} size="lg">
            {complete ? (
              <>
                {finishLabel}
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                {busy ? "Saving..." : `Mark complete and continue`}
              </>
            )}
          </Button>
        ) : (
          <Button asChild variant="outline">
            <Link href={destination}>
              {finishLabel}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}
