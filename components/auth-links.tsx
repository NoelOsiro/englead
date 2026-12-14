"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { signOut } from "@/app/lib/actions/auth"
import { useCallback, useEffect, useState } from "react"

export function AuthLinks() {
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()

    const loadSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUserId(session?.user.id ?? null)
    }

    loadSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: string, session: { user: { id: string } } | null) => {
      setUserId(session?.user.id ?? null)
    })

    return () => {
      authListener?.subscription?.unsubscribe()
    }
  }, [])

  const handleSignOut = useCallback(async () => {
    await signOut()
  }, [])

  if (userId) {
    return (
      <div className="flex w-full flex-row items-center gap-3 whitespace-nowrap sm:w-auto">
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          Dashboard
        </Link>
        <Button
          variant="outline"
          size="sm"
          className="w-full sm:w-auto"
          onClick={handleSignOut}
        >
          Sign out
        </Button>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-row items-center gap-3 whitespace-nowrap sm:w-auto">
      <Link href="/sign-in" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        Sign in
      </Link>
      <Link href="/sign-up" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        Sign up
      </Link>
    </div>
  )
}
