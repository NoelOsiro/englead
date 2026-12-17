"use client"

import { useCallback, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlertTriangle, CheckCircle2 } from "lucide-react"

type OrgBranding = {
  logo_url: string | null
  primary_color: string | null
  accent_color: string | null
  display_name: string | null
}

function csvEscape(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ""
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.map((h) => csvEscape(h)).join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\r\n")
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

type ComplianceRow = {
  name: string
  reg_no: string
  points: number
  target: number
  status: string
}

export default function OrgBrandingPage() {
  const [org, setOrg] = useState<OrgBranding>({
    logo_url: "",
    primary_color: "#14B8A6",
    accent_color: "#F59E0B",
    display_name: "",
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [complianceData, setComplianceData] = useState<ComplianceRow[]>([])

  const supabase = createClient()

  const loadOrg = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabaseAny = supabase as any
      const { data, error: queryError } = await supabaseAny
        .from("orgs")
        .select("logo_url, primary_color, accent_color, display_name")
        .eq("is_default", true)
        .maybeSingle()

      if (queryError) {
        setError(queryError.message)
      } else if (data) {
        setOrg({
          logo_url: (data.logo_url as string | null) ?? "",
          primary_color: (data.primary_color as string | null) ?? "#14B8A6",
          accent_color: (data.accent_color as string | null) ?? "#F59E0B",
          display_name: (data.display_name as string | null) ?? "",
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const loadReportData = useCallback(async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabaseAny = supabase as any
      const { data: compliance } = await supabaseAny
        .from("member_compliance")
        .select("full_name, reg_no, verified_points, annual_target, compliance_status")
      if (compliance) {
        setComplianceData(
          compliance.map((c: Record<string, unknown>) => ({
            name: String(c.full_name ?? ""),
            reg_no: String(c.reg_no ?? ""),
            points: Number(c.verified_points ?? 0),
            target: Number(c.annual_target ?? 0),
            status: String(c.compliance_status ?? ""),
          }))
        )
      }
    } catch {
      // Keep export button disabled when compliance view is unavailable
    }
  }, [supabase])

  useEffect(() => {
    const fetchData = async () => {
      await loadOrg()
      await loadReportData()
    }
    fetchData()
  }, [loadOrg, loadReportData])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSavedNotice(null)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabaseAny = supabase as any
      const { error: updateError } = await supabaseAny
        .from("orgs")
        .update({
          logo_url: org.logo_url?.trim() || null,
          primary_color: org.primary_color || null,
          accent_color: org.accent_color || null,
          display_name: org.display_name?.trim() || null,
        })
        .eq("is_default", true)

      if (updateError) {
        setError(updateError.message)
      } else {
        setSavedNotice("Organization branding saved.")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Organization Branding</h1>
          <p className="text-muted-foreground">
            Configure org branding and export compliance reports
          </p>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">Loading organisation settings...</p>
        </div>
      )}

      {!loading && (
        <>
          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {savedNotice && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                {savedNotice}
              </p>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Branding Configuration</CardTitle>
                <CardDescription>Customise the organisation appearance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="display_name"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Display Name
                  </label>
                  <Input
                    id="display_name"
                    value={org.display_name ?? ""}
                    onChange={(e) => {
                      setSavedNotice(null)
                      setOrg((prev) => ({ ...prev, display_name: e.target.value }))
                    }}
                    placeholder="e.g. Institution of Engineers of Kenya"
                    disabled={saving}
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="logo_url"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Logo URL
                  </label>
                  <Input
                    id="logo_url"
                    type="url"
                    value={org.logo_url ?? ""}
                    onChange={(e) => {
                      setSavedNotice(null)
                      setOrg((prev) => ({ ...prev, logo_url: e.target.value }))
                    }}
                    placeholder="https://example.com/logo.png"
                    disabled={saving}
                  />
                </div>
                <div className="grid gap-4 grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="primary_color"
                      className="text-sm font-medium text-muted-foreground"
                    >
                      Primary Color
                    </label>
                    <Input
                      id="primary_color"
                      type="color"
                      value={org.primary_color || "#14B8A6"}
                      onChange={(e) => {
                        setSavedNotice(null)
                        setOrg((prev) => ({ ...prev, primary_color: e.target.value }))
                      }}
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="accent_color"
                      className="text-sm font-medium text-muted-foreground"
                    >
                      Accent Color
                    </label>
                    <Input
                      id="accent_color"
                      type="color"
                      value={org.accent_color || "#F59E0B"}
                      onChange={(e) => {
                        setSavedNotice(null)
                        setOrg((prev) => ({ ...prev, accent_color: e.target.value }))
                      }}
                      disabled={saving}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="default" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : "Save Branding"}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>CSV Export</CardTitle>
                <CardDescription>Download compliance and ledger reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      downloadCsv(
                        "iek-member-compliance.csv",
                        [
                          "Member Name",
                          "Reg. No.",
                          "Verified Points",
                          "Annual Target",
                          "Status",
                        ],
                        complianceData.map((c) => [
                          csvEscape(c.name),
                          csvEscape(c.reg_no),
                          csvEscape(c.points),
                          csvEscape(c.target),
                          csvEscape(c.status),
                        ])
                      )
                    }}
                    disabled={complianceData.length === 0}
                  >
                    Export Member Compliance
                  </Button>
                </div>
                <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
                  <p className="font-medium mb-1">CSV Format Notes:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>
                      Fields containing commas, quotes, or newlines are properly escaped per RFC
                      4180.
                    </li>
                    <li>
                      Text fields with embedded quotes are wrapped in double quotes with internal
                      quotes doubled.
                    </li>
                    <li>Encodings use UTF-8 with CRLF line endings.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}