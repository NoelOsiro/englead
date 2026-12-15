"use client"

import { useCallback, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Users, AlertTriangle } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type ProfileRow = {
  user_id: string
  full_name: string | null
  reg_no: string | null
  email: string | null
  role: string
  org_id: string
}

type RoleOption = "member" | "reviewer" | "admin"

function roleVariant(role: string) {
  switch (role) {
    case "admin": return "destructive"
    case "reviewer": return "default"
    case "member": return "outline"
    default: return "outline"
  }
}

export default function MemberRolesPage() {
  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState<Record<string, boolean>>({})
  const [newRole, setNewRole] = useState<Record<string, RoleOption>>({})

  const supabase = createClient()

  const loadProfiles = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id, full_name, reg_no, role, org_id")
        .order("full_name", { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setProfiles((data ?? []) as ProfileRow[])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    const fetchProfiles = async () => {
      await loadProfiles()
    }
    fetchProfiles()
  }, [loadProfiles])

  const handleSetRole = async (userId: string, role: RoleOption) => {
    setSaving((prev) => ({ ...prev, [userId]: true }))
    try {
      const { error } = await supabase.rpc("admin_set_member_role", {
        new_role: role,
        target_user: userId,
      })
      if (error) {
        setError(error.message)
      } else {
        setProfiles((prev) =>
          prev.map((p) => (p.user_id === userId ? { ...p, role } : p))
        )
        setNewRole((prev) => {
          const next = { ...prev }
          delete next[userId]
          return next
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      const nextSaving = { ...saving }
      delete nextSaving[userId]
      setSaving(nextSaving)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Member Role Management</h1>
          <p className="text-muted-foreground">
            Assign admin, reviewer, or member roles to organisation users
          </p>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">Loading members...</p>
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
            <CardTitle>Organisation Members</CardTitle>
            <CardDescription>
              Manage CPD portal access roles for members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead className="text-center">Reg. No.</TableHead>
                    <TableHead className="text-center">Current Role</TableHead>
                    <TableHead className="text-center">Assign Role</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profiles.length > 0 ? (
                    profiles.map((profile) => (
                      <TableRow key={profile.user_id}>
                        <TableCell>
                          <div className="font-medium">{profile.full_name ?? "Unnamed"}</div>
                          <p className="text-xs text-muted-foreground">{profile.org_id}</p>
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {profile.reg_no ?? "—"}
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          <Badge variant={roleVariant(profile.role)}>
                            {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          <Input
                            value={newRole[profile.user_id] ?? profile.role as RoleOption}
                            onChange={(e) => {
                              setNewRole((prev) => ({
                                ...prev,
                                [profile.user_id]: e.target.value as RoleOption,
                              }))
                            }}
                            className="h-7 w-20 text-xs"
                            disabled={saving[profile.user_id]}
                          />
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          <Button
                            variant={roleVariant(newRole[profile.user_id] ?? profile.role as RoleOption)}
                            size="sm"
                            disabled={saving[profile.user_id]}
                            onClick={() =>
                              handleSetRole(profile.user_id, newRole[profile.user_id] ?? (profile.role as RoleOption))
                            }
                          >
                            {saving[profile.user_id] ? "..." : "Set Role"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        {error ? (
                          <span>Error loading members: {error}</span>
                        ) : (
                          <>
                            <Users className="h-5 w-5 mb-1" />
                            <p>No members found.</p>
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
