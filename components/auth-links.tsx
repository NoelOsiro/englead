"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { signOut } from "@/app/lib/actions/auth";
import { useCallback, useEffect, useState } from "react";

interface AuthLinksProps {
  prominent?: boolean;
}

export function AuthLinks({ prominent = false }: AuthLinksProps) {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    const loadSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUserId(session?.user.id ?? null);
    };

    loadSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event: string, session: { user: { id: string } } | null) => {
        setUserId(session?.user.id ?? null);
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
  }, []);

  if (userId) {
    return (
      <div className={`flex w-full flex-row items-center gap-3 whitespace-nowrap sm:w-auto${prominent ? " justify-center" : ""}`}>
        <Button asChild className={prominent ? "w-full font-bold sm:w-48" : ""}>
          <Link href="/dashboard">{prominent ? "Go to dashboard" : "Dashboard"}</Link>
        </Button>
        {!prominent && (
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            onClick={handleSignOut}
          >
            Sign out
          </Button>
        )}
      </div>
    );
  }

  if (prominent) {
    return (
      <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Button asChild className="w-full font-bold sm:w-48">
          <Link href="/sign-up">
            Get started
            <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </Button>
        <Button asChild variant="secondary" className="w-full font-bold sm:w-48">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-row items-center gap-3 whitespace-nowrap sm:w-auto">
      <Link href="/sign-in" className="text-sm text-muted-foreground transition-colors hover:text-primary">
        Sign in
      </Link>
      <Link href="/sign-up" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        Sign up
      </Link>
    </div>
  );
}
