"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export function GoogleSignInButton() {
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    // Ensure the browser client is initialized
    // eslint-disable-next-line @typescript-eslint/no-empty-function
  }, [])

  const handleGoogleSignIn = async () => {
    const origin = window.location.origin
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleGoogleSignIn}
    >
      Sign in with Google
    </Button>
  )
}
