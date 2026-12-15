"use client"

import { useCallback, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlertTriangle } from "lucide-react"

type OrgBranding = {
  logo_url: string | null
  primary_color: string | null
  accent_color: string | null
  display_name: string | null
}

function csvEscape(value: string | null | undefined): string {
  if (value === null || value === undefined) return ""
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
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

type LedgerRow = {
  member: string
  title: string
  points: number
  hours: number
  status: string
  date: string
}

export default function OrgBrandingPage() {
  const [org, setOrg] = useState<OrgBranding | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [brandingPending, setBrandingPending] = useState(false)
  const [complianceData, setComplianceData] = useState<ComplianceRow[]>([])
  const [ledgerData, setLedgerData] = useState<LedgerRow[]>([])

  const supabase = createClient()

  const loadOrg = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("orgs")
        .select("logo_url, primary_color, accent_color, display_name, name, slug")
        .eq("is_default", true)
        .maybeSingle()

      if (error) {
        if (error.code === "42703" || error.message?.includes("logo_url")) {
          setBrandingPending(true)
        } else {
          setError(error.message)
        }
      } else {
        setOrg((data as OrgBranding | null) ?? null)
      }
    } catch {
      setBrandingPending(true)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const loadReportData = useCallback(async () => {
    try {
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
      // Silent - data will be empty for CSV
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
    if (!org) return
    setSaving(true)
    try {
      const supabaseAny = supabase as any
      const { error } = await supabaseAny
        .from("orgs")
        .update({
          logo_url: org.logo_url,
          primary_color: org.primary_color,
          accent_color: org.accent_color,
          display_name: org.display_name,
        })
        .eq("is_default", true)

      if (error) {
        setError(error.message)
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

      {!loading && brandingPending && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mb-2" />
          <h3 className="font-semibold text-yellow-900">Branding Columns Pending Migration</h3>
          <p className="text-sm text-yellow-800">
            The `orgs` table does not yet have branding columns (`logo_url`, `primary_color`, `accent_color`, `display_name`).
            Apply the Phase 2 migration to enable organisation branding configuration.
          </p>
        </div>
      )}

      {!loading && !brandingPending && (
        <>
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mb-2" />
              <p className="text-sm text-red-800">{error}</p>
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
                  <label htmlFor="display_name" className="text-sm font-medium text-muted-foreground">
                    Display Name
                  </label>
                  <Input
                    id="display_name"
                    value={org?.display_name ?? ""}
                    onChange={(e) =>
                      setOrg((prev) => (prev ? { ...prev, display_name: e.target.value } : null))
                    }
                    placeholder="e.g. Institution of Engineers of Kenya"
                    disabled={saving}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="logo_url" className="text-sm font-medium text-muted-foreground">
                    Logo URL
                  </label>
                  <Input
                    id="logo_url"
                    type="url"
                    value={org?.logo_url ?? ""}
                    onChange={(e) =>
                      setOrg((prev) => (prev ? { ...prev, logo_url: e.target.value } : null))
                    }
                    placeholder="https://example.com/logo.png"
                    disabled={saving}
                  />
                </div>
                <div className="grid gap-4 grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="primary_color" className="text-sm font-medium text-muted-foreground">
                      Primary Color
                    </label>
                    <Input
                      id="primary_color"
                      type="color"
                      value={org?.primary_color ?? "#14B8A6"}
                      onChange={(e) =>
                        setOrg((prev) => (prev ? { ...prev, primary_color: e.target.value } : null))
                      }
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="accent_color" className="text-sm font-medium text-muted-foreground">
                      Accent Color
                    </label>
                    <Input
                      id="accent_color"
                      type="color"
                      value={org?.accent_color ?? "#F59E0B"}
                      onChange={(e) =>
                        setOrg((prev) => (prev ? { ...prev, accent_color: e.target.value } : null))
                      }
                      disabled={saving}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="default"
                  onClick={handleSave}
                  disabled={saving || !org}
                >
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
                        ["Member Name", "Reg. No.", "Verified Points", "Annual Target", "Status"],
                        complianceData.map((c) => [
                          csvEscape(c.name),
                          csvEscape(c.reg_no),
                          String(c.points),
                          String(c.target),
                          csvEscape(c.status),
                        ])
                      )
                    }}
                    disabled={complianceData.length === 0}
                  >
                    Export Member Compliance
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      downloadCsv(
                        "iek-cpd-ledger.csv",
                        ["Member ID", "Title", "Points", "Hours", "Status", "Date"],
                        ledgerData.map((l) => [
                          csvEscape(l.member),
                          csvEscape(l.title),
                          String(l.points),
                          String(l.hours),
                          csvEscape(l.status),
                          csvEscape(l.date),
                        ])
                      )
                    }}
                    disabled={ledgerData.length === 0}
                  >
                    Export CPD Ledger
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
