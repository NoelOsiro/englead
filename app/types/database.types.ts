export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      card_progress: {
        Row: {
          card_id: string
          completed_at: string
          org_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          completed_at?: string
          org_id: string
          user_id: string
        }
        Update: {
          card_id?: string
          completed_at?: string
          org_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_progress_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_progress_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      cards: {
        Row: {
          body_md: string
          course_id: string
          cpd_hours: number | null
          created_at: string
          estimated_minutes: number
          id: string
          org_id: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body_md: string
          course_id: string
          cpd_hours?: number | null
          created_at?: string
          estimated_minutes?: number
          id?: string
          org_id: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          body_md?: string
          course_id?: string
          cpd_hours?: number | null
          created_at?: string
          estimated_minutes?: number
          id?: string
          org_id?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "cards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "my_course_progress"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "cards_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reviews: {
        Row: {
          created_at: string
          decision: string
          id: string
          notes: string | null
          org_id: string
          reviewer_id: string | null
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          id?: string
          notes?: string | null
          org_id: string
          reviewer_id?: string | null
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          notes?: string | null
          org_id?: string
          reviewer_id?: string | null
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_reviews_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      courses: {
        Row: {
          activity_type: string
          cpd_hours: number
          created_at: string
          id: string
          org_id: string
          pass_mark: number
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          stream_id: string
          summary: string | null
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          activity_type?: string
          cpd_hours: number
          created_at?: string
          id?: string
          org_id: string
          pass_mark?: number
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          stream_id: string
          summary?: string | null
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          activity_type?: string
          cpd_hours?: number
          created_at?: string
          id?: string
          org_id?: string
          pass_mark?: number
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          stream_id?: string
          summary?: string | null
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "courses_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["id"]
          },
        ]
      }
      cpd_ledger: {
        Row: {
          activity_type: string
          category: string
          created_at: string
          evidence_id: string | null
          hours: number
          id: string
          notes: string | null
          occurred_on: string
          org_id: string
          points: number
          source: Database["public"]["Enums"]["cpd_source"]
          source_ref: string | null
          status: Database["public"]["Enums"]["cpd_status"]
          title: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          category?: string
          created_at?: string
          evidence_id?: string | null
          hours: number
          id?: string
          notes?: string | null
          occurred_on: string
          org_id: string
          points?: number
          source: Database["public"]["Enums"]["cpd_source"]
          source_ref?: string | null
          status?: Database["public"]["Enums"]["cpd_status"]
          title: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          activity_type?: string
          category?: string
          created_at?: string
          evidence_id?: string | null
          hours?: number
          id?: string
          notes?: string | null
          occurred_on?: string
          org_id?: string
          points?: number
          source?: Database["public"]["Enums"]["cpd_source"]
          source_ref?: string | null
          status?: Database["public"]["Enums"]["cpd_status"]
          title?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cpd_ledger_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cpd_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "cpd_ledger_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      cpd_rules: {
        Row: {
          active: boolean
          activity_type: string
          category: string
          created_at: string
          id: string
          is_placeholder: boolean
          label: string
          notes: string | null
          org_id: string
          points_per_hour: number
          valid_from: string
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          activity_type: string
          category: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          label: string
          notes?: string | null
          org_id: string
          points_per_hour: number
          valid_from: string
          valid_to?: string | null
        }
        Update: {
          active?: boolean
          activity_type?: string
          category?: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          label?: string
          notes?: string | null
          org_id?: string
          points_per_hour?: number
          valid_from?: string
          valid_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cpd_rules_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      cpd_targets: {
        Row: {
          annual_points: number
          created_at: string
          grade: string | null
          id: string
          is_placeholder: boolean
          notes: string | null
          org_id: string
          valid_from: string
        }
        ComputedFields: never
        Insert: {
          annual_points: number
          created_at?: string
          grade?: string | null
          id?: string
          is_placeholder?: boolean
          notes?: string | null
          org_id: string
          valid_from: string
        }
        Update: {
          annual_points?: number
          created_at?: string
          grade?: string | null
          id?: string
          is_placeholder?: boolean
          notes?: string | null
          org_id?: string
          valid_from?: string
        }
        Relationships: [
          {
            foreignKeyName: "cpd_targets_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      orgs: {
        Row: {
          accent_color: string
          created_at: string
          display_name: string | null
          id: string
          is_default: boolean
          logo_url: string | null
          name: string
          primary_color: string
          slug: string
          tagline: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          created_at?: string
          display_name?: string | null
          id?: string
          is_default?: boolean
          logo_url?: string | null
          name: string
          primary_color?: string
          slug: string
          tagline?: string | null
        }
        Update: {
          accent_color?: string
          created_at?: string
          display_name?: string | null
          id?: string
          is_default?: boolean
          logo_url?: string | null
          name?: string
          primary_color?: string
          slug?: string
          tagline?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          discipline: string | null
          full_name: string | null
          grade: string | null
          org_id: string
          reg_no: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discipline?: string | null
          full_name?: string | null
          grade?: string | null
          org_id: string
          reg_no?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          discipline?: string | null
          full_name?: string | null
          grade?: string | null
          org_id?: string
          reg_no?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_answers: {
        Row: {
          correct_option_id: string
          explanation: string | null
          org_id: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          correct_option_id: string
          explanation?: string | null
          org_id: string
          question_id: string
        }
        Update: {
          correct_option_id?: string
          explanation?: string | null
          org_id?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_answers_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: NonNullable<Json>
          course_id: string
          created_at: string
          id: string
          org_id: string
          passed: boolean
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          course_id: string
          created_at?: string
          id?: string
          org_id: string
          passed: boolean
          score: number
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          course_id?: string
          created_at?: string
          id?: string
          org_id?: string
          passed?: boolean
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "my_course_progress"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "quiz_attempts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          course_id: string
          created_at: string
          id: string
          options: NonNullable<Json>
          org_id: string
          prompt: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          options: NonNullable<Json>
          org_id: string
          prompt: string
          sort_order?: number
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          options?: NonNullable<Json>
          org_id?: string
          prompt?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_questions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "my_course_progress"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "quiz_questions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      streams: {
        Row: {
          created_at: string
          description: string | null
          id: string
          org_id: string
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          org_id: string
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          org_id?: string
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "streams_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      cpd_member_summary: {
        Row: {
          annual_target: number | null
          org_id: string | null
          pending_points: number | null
          user_id: string | null
          verified_hours: number | null
          verified_points: number | null
          year: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cpd_ledger_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cpd_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      cpd_verification_queue: {
        Row: {
          activity_type: string | null
          category: string | null
          created_at: string | null
          evidence_id: string | null
          full_name: string | null
          hours: number | null
          id: string | null
          notes: string | null
          occurred_on: string | null
          points: number | null
          reg_no: string | null
          source: Database["public"]["Enums"]["cpd_source"] | null
          title: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cpd_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      my_course_progress: {
        Row: {
          best_score: number | null
          cards_done: number | null
          cards_total: number | null
          course_id: string | null
          cpd_hours: number | null
          pass_mark: number | null
          passed: boolean | null
          stream_id: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          best_score?: never
          cards_done?: never
          cards_total?: never
          course_id?: string | null
          cpd_hours?: number | null
          pass_mark?: number | null
          passed?: never
          stream_id?: string | null
          title?: string | null
        }
        Update: {
          best_score?: never
          cards_done?: never
          cards_total?: never
          course_id?: string | null
          cpd_hours?: number | null
          pass_mark?: number | null
          passed?: never
          stream_id?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["id"]
          },
        ]
      }
      review_queue: {
        Row: {
          last_decision: string | null
          last_notes: string | null
          parent_title: string | null
          submitted_at: string | null
          target_id: string | null
          target_type: string | null
          title: string | null
          version: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_compliance_overview: {
        Args: { p_year?: number }
        Returns: {
          annual_target: number
          compliant: boolean
          discipline: string
          full_name: string
          grade: string
          pct_complete: number
          pending_points: number
          reg_no: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
          verified_hours: number
          verified_points: number
        }[]
      }
      admin_course_completion: {
        Args: Record<PropertyKey, never>
        Returns: {
          attempts: number
          avg_score: number
          cards_total: number
          course_id: string
          course_title: string
          learners_passed: number
          learners_started: number
          status: Database["public"]["Enums"]["content_status"]
          stream_title: string
        }[]
      }
      admin_export_ledger: {
        Args: {
          p_status?: Database["public"]["Enums"]["cpd_status"]
          p_year?: number
        }
        Returns: {
          activity_type: string
          category: string
          discipline: string
          full_name: string
          grade: string
          hours: number
          occurred_on: string
          points: number
          reg_no: string
          source: Database["public"]["Enums"]["cpd_source"]
          status: Database["public"]["Enums"]["cpd_status"]
          title: string
          verified_at: string
          verified_by_name: string
        }[]
      }
      admin_org_kpis: { Args: { p_year?: number }; Returns: Json }
      admin_question_performance: {
        Args: { p_course_id: string }
        Returns: {
          attempts: number
          pct_correct: number
          prompt: string
          question_id: string
        }[]
      }
      admin_set_member_role: {
        Args: {
          new_role: Database["public"]["Enums"]["user_role"]
          target_user: string
        }
        Returns: undefined
      }
      admin_skill_gap_heatmap: {
        Args: Record<PropertyKey, never>
        Returns: {
          discipline: string
          members: number
          members_passed: number
          members_started: number
          pass_rate: number
          stream_id: string
          stream_title: string
        }[]
      }
      mark_card_complete: { Args: { p_card_id: string }; Returns: undefined }
      review_content: {
        Args: {
          p_decision: string
          p_id: string
          p_notes?: string
          p_type: string
        }
        Returns: undefined
      }
      submit_content_for_review: {
        Args: { p_id: string; p_type: string }
        Returns: undefined
      }
      submit_quiz: {
        Args: { p_answers: Json; p_course_id: string }
        Returns: Json
      }
      verify_cpd_entry: {
        Args: {
          decision: Database["public"]["Enums"]["cpd_status"]
          entry_id: string
          note?: string
        }
        Returns: {
          activity_type: string
          category: string
          created_at: string
          evidence_id: string | null
          hours: number
          id: string
          notes: string | null
          occurred_on: string
          org_id: string
          points: number
          source: Database["public"]["Enums"]["cpd_source"]
          source_ref: string | null
          status: Database["public"]["Enums"]["cpd_status"]
          title: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "cpd_ledger"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      content_status: "draft" | "in_review" | "approved"
      cpd_source: "platform" | "external" | "manual"
      cpd_status: "pending" | "verified" | "rejected"
      user_role: "member" | "reviewer" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      content_status: ["draft", "in_review", "approved"],
      cpd_source: ["platform", "external", "manual"],
      cpd_status: ["pending", "verified", "rejected"],
      user_role: ["member", "reviewer", "admin"],
    },
  },
} as const
