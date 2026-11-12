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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_clients: {
        Row: {
          address: string
          contacts: Json
          country: string
          created_at: string
          created_by: string
          id: string
          industry: string
          legal_name: string
          organization_id: string
          registration_no: string
          tax_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          address?: string
          contacts?: Json
          country?: string
          created_at?: string
          created_by: string
          id?: string
          industry?: string
          legal_name: string
          organization_id: string
          registration_no?: string
          tax_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: string
          contacts?: Json
          country?: string
          created_at?: string
          created_by?: string
          id?: string
          industry?: string
          legal_name?: string
          organization_id?: string
          registration_no?: string
          tax_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_clients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_engagements: {
        Row: {
          client_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          engagement_type: string | null
          id: string
          key_dates: Json
          lead: string
          objectives: string
          organization_id: string
          period_end: string | null
          period_start: string | null
          program_id: string
          reporting_currency: string
          scope_notes: string
          status: string
          team: Json
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          engagement_type?: string | null
          id?: string
          key_dates?: Json
          lead?: string
          objectives?: string
          organization_id: string
          period_end?: string | null
          period_start?: string | null
          program_id: string
          reporting_currency?: string
          scope_notes?: string
          status?: string
          team?: Json
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          engagement_type?: string | null
          id?: string
          key_dates?: Json
          lead?: string
          objectives?: string
          organization_id?: string
          period_end?: string | null
          period_start?: string | null
          program_id?: string
          reporting_currency?: string
          scope_notes?: string
          status?: string
          team?: Json
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_engagements_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "audit_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_engagements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_engagements_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: true
            referencedRelation: "audit_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor: string | null
          at: string
          details: Json
          id: number
          row_id: string | null
          table_name: string
        }
        Insert: {
          action: string
          actor?: string | null
          at?: string
          details?: Json
          id?: never
          row_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor?: string | null
          at?: string
          details?: Json
          id?: never
          row_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      audit_program_items: {
        Row: {
          created_at: string
          id: string
          position: number
          program_id: string
          snapshot: Json
          source_procedure_id: string | null
          source_review_status: string
          source_version: number
          source_visibility: string
        }
        Insert: {
          created_at?: string
          id?: string
          position: number
          program_id: string
          snapshot: Json
          source_procedure_id?: string | null
          source_review_status: string
          source_version: number
          source_visibility: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          program_id?: string
          snapshot?: Json
          source_procedure_id?: string | null
          source_review_status?: string
          source_version?: number
          source_visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "audit_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_program_items_source_procedure_id_fkey"
            columns: ["source_procedure_id"]
            isOneToOne: false
            referencedRelation: "procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_program_requests: {
        Row: {
          confirm_unreviewed: boolean
          id: string
          idempotency_key: string
          organization_id: string
          prepared_at: string
          prepared_by: string
          procedure_ids: string[]
          procedure_versions: Json
          scope: Json
          title: string
        }
        Insert: {
          confirm_unreviewed: boolean
          id?: string
          idempotency_key: string
          organization_id: string
          prepared_at?: string
          prepared_by: string
          procedure_ids: string[]
          procedure_versions: Json
          scope: Json
          title: string
        }
        Update: {
          confirm_unreviewed?: boolean
          id?: string
          idempotency_key?: string
          organization_id?: string
          prepared_at?: string
          prepared_by?: string
          procedure_ids?: string[]
          procedure_versions?: Json
          scope?: Json
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_program_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_programs: {
        Row: {
          active_member_count: number | null
          approval_reason: string | null
          approval_type: string | null
          approved_at: string
          approved_by: string
          created_at: string
          id: string
          idempotency_key: string
          organization_id: string
          prepared_by: string | null
          scope: Json
          status: string
        }
        Insert: {
          active_member_count?: number | null
          approval_reason?: string | null
          approval_type?: string | null
          approved_at?: string
          approved_by: string
          created_at?: string
          id?: string
          idempotency_key: string
          organization_id: string
          prepared_by?: string | null
          scope?: Json
          status?: string
        }
        Update: {
          active_member_count?: number | null
          approval_reason?: string | null
          approval_type?: string | null
          approved_at?: string
          approved_by?: string
          created_at?: string
          id?: string
          idempotency_key?: string
          organization_id?: string
          prepared_by?: string | null
          scope?: Json
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_programs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_xray_ai_guard: {
        Row: {
          id: string
          message: string
          next_allowed_at: string
          paused: boolean
          status: number
        }
        Insert: {
          id: string
          message?: string
          next_allowed_at?: string
          paused?: boolean
          status?: number
        }
        Update: {
          id?: string
          message?: string
          next_allowed_at?: string
          paused?: boolean
          status?: number
        }
        Relationships: []
      }
      organization_members: {
        Row: {
          created_at: string
          organization_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          organization_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          is_personal: boolean
          name: string
          separation_required: boolean
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          is_personal?: boolean
          name: string
          separation_required?: boolean
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          is_personal?: boolean
          name?: string
          separation_required?: boolean
        }
        Relationships: []
      }
      procedure_versions: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          procedure_id: string
          snapshot: Json
          version: number
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          procedure_id: string
          snapshot: Json
          version: number
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          procedure_id?: string
          snapshot?: Json
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "procedure_versions_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      procedures: {
        Row: {
          created_at: string
          created_by: string
          domain: string
          evidence_ar: string
          evidence_en: string
          id: string
          license_name: string
          license_notes: string
          objective_ar: string
          objective_en: string
          organization_id: string | null
          process: string
          review_status: string
          risks: Json
          sector: string
          source_procedure_id: string | null
          source_reference: string
          source_type: string
          source_version: number | null
          steps: Json
          test_type: string
          title_ar: string
          title_en: string
          updated_at: string
          updated_by: string | null
          version: number
          visibility: string
        }
        Insert: {
          created_at?: string
          created_by?: string
          domain?: string
          evidence_ar?: string
          evidence_en?: string
          id?: string
          license_name?: string
          license_notes?: string
          objective_ar?: string
          objective_en?: string
          organization_id?: string | null
          process?: string
          review_status?: string
          risks?: Json
          sector?: string
          source_procedure_id?: string | null
          source_reference?: string
          source_type?: string
          source_version?: number | null
          steps?: Json
          test_type?: string
          title_ar?: string
          title_en: string
          updated_at?: string
          updated_by?: string | null
          version?: number
          visibility: string
        }
        Update: {
          created_at?: string
          created_by?: string
          domain?: string
          evidence_ar?: string
          evidence_en?: string
          id?: string
          license_name?: string
          license_notes?: string
          objective_ar?: string
          objective_en?: string
          organization_id?: string | null
          process?: string
          review_status?: string
          risks?: Json
          sector?: string
          source_procedure_id?: string | null
          source_reference?: string
          source_type?: string
          source_version?: number | null
          steps?: Json
          test_type?: string
          title_ar?: string
          title_en?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "procedures_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedures_source_procedure_id_fkey"
            columns: ["source_procedure_id"]
            isOneToOne: false
            referencedRelation: "procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      public_submissions: {
        Row: {
          created_at: string
          id: string
          procedure_id: string
          proposed_snapshot: Json
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_note: string
          status: string
          submitted_by: string
          target_procedure_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          procedure_id: string
          proposed_snapshot: Json
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string
          status?: string
          submitted_by: string
          target_procedure_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          procedure_id?: string
          proposed_snapshot?: Json
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string
          status?: string
          submitted_by?: string
          target_procedure_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "public_submissions_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "procedures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "public_submissions_target_procedure_id_fkey"
            columns: ["target_procedure_id"]
            isOneToOne: false
            referencedRelation: "procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      active_audit_member: {
        Args: { _org: string; _user: string }
        Returns: boolean
      }
      approve_audit_program: {
        Args: {
          _confirm_unreviewed: boolean
          _idempotency_key: string
          _org: string
          _procedure_ids: string[]
          _scope: Json
          _title: string
        }
        Returns: string
      }
      audit_active_member_count: { Args: { _org: string }; Returns: number }
      audit_approval_policy: { Args: { _org: string }; Returns: Json }
      can_edit_org: { Args: { _org: string; _user: string }; Returns: boolean }
      copy_procedure_to_private: {
        Args: { _procedure_id: string }
        Returns: string
      }
      ensure_personal_organization: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_org_member: { Args: { _org: string; _user: string }; Returns: boolean }
      prepare_audit_program: {
        Args: {
          _confirm_unreviewed: boolean
          _idempotency_key: string
          _org: string
          _procedure_ids: string[]
          _scope: Json
          _title: string
        }
        Returns: string
      }
      reserve_business_xray_ai: { Args: never; Returns: Json }
      review_public_submission: {
        Args: { _approve: boolean; _note: string; _submission_id: string }
        Returns: string
      }
      save_audit_client: {
        Args: { _client_id: string; _data: Json; _org: string }
        Returns: string
      }
      save_audit_engagement: {
        Args: { _complete: boolean; _data: Json; _engagement_id: string }
        Returns: undefined
      }
      submit_for_public_library: {
        Args: { _procedure_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "library_admin" | "library_reviewer"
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
      app_role: ["library_admin", "library_reviewer"],
    },
  },
} as const
