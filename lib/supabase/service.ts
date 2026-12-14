import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createServiceClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll() {
          // Service client only reads; never writes cookies.
        },
      },
    }
  )
}
