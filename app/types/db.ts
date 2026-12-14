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
