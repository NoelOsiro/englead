import { Database } from "./database.types"

export type Profile = Database["public"]["Tables"]["profiles"]["Row"]
export type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"]
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"]

export type LedgerEntry = Database["public"]["Tables"]["cpd_ledger"]["Row"]
export type LedgerInsert = Database["public"]["Tables"]["cpd_ledger"]["Insert"]

export type CpdStatus = Database["public"]["Enums"]["cpd_status"]
export type CpdSource = Database["public"]["Enums"]["cpd_source"]
export type UserRole = Database["public"]["Enums"]["user_role"]

export type CpdRule = Database["public"]["Tables"]["cpd_rules"]["Row"]
export type CpdTarget = Database["public"]["Tables"]["cpd_targets"]["Row"]
export type CpdMemberSummary = Database["public"]["Views"]["cpd_member_summary"]["Row"]
export type Org = Database["public"]["Tables"]["orgs"]["Row"]

export type Stream = Database["public"]["Tables"]["streams"]["Row"]
export type Course = Database["public"]["Tables"]["courses"]["Row"]
export type Card = Database["public"]["Tables"]["cards"]["Row"]
export type QuizQuestion = Database["public"]["Tables"]["quiz_questions"]["Row"]
export type QuizAnswer = Database["public"]["Tables"]["quiz_answers"]["Row"]
export type QuizAttempt = Database["public"]["Tables"]["quiz_attempts"]["Row"]
export type ContentReview = Database["public"]["Tables"]["content_reviews"]["Row"]

// Phase 2 custom view types (views created via migration; not yet in generated types)
export type MemberCompliance = {
  user_id: string
  full_name: string | null
  reg_no: string | null
  discipline: string | null
  grade: string | null
  org_id: string
  org_name: string | null
  verified_points: number
  pending_points: number
  annual_target: number
  progress_pct: number
  compliance_status: "compliant" | "partial" | "non_compliant"
}

export type CourseCompletionRate = {
  course_id: string
  course_title: string | null
  stream_slug: string | null
  stream_title: string | null
  enrolled_count: number
  passed_count: number
  completion_rate_pct: number
  cpd_hours: number | null
  pass_mark: number | null
}

export type MemberSkillGap = {
  user_id: string
  full_name: string | null
  org_id: string
  category: string | null
  entry_count: number
  total_points: number | null
  total_hours: number | null
}

export type PendingCpdEntry = {
  id: string
  user_id: string
  full_name: string | null
  reg_no: string | null
  title: string | null
  activity_type: string | null
  category: string | null
  hours: number
  points: number | null
  source: Database["public"]["Enums"]["cpd_source"]
  source_ref: string | null
  occurred_on: string
  created_at: string
  notes: string | null
}

export type ContentReviewQueueItem = {
  target_id: string
  target_type: string
  decision: string | null
  notes: string | null
  reviewed_at: string | null
  reviewer_name: string | null
  target_title: string | null
  target_status: string | null
}

export type ContentAwaitingReviewItem = {
  target_type: string
  target_id: string
  target_title: string | null
  target_status: string | null
  created_at: string | null
  org_id: string
}

// Org branding extension (columns added via migration; not yet in generated types)
export type OrgBranding = {
  logo_url: string | null
  primary_color: string | null
  accent_color: string | null
  display_name: string | null
}
