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
      app_settings: {
        Row: {
          announcement: string
          board_subtitle: string
          board_title: string
          id: boolean
          posting_open: boolean
          signup_open: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcement?: string
          board_subtitle?: string
          board_title?: string
          id?: boolean
          posting_open?: boolean
          signup_open?: boolean
          updated_at?: string
        }
        Update: {
          announcement?: string
          board_subtitle?: string
          board_title?: string
          id?: boolean
          posting_open?: boolean
          signup_open?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      box_messages: {
        Row: {
          created_at: string
          done: boolean
          id: string
          kind: string
          message: string
          sender_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          id?: string
          kind?: string
          message: string
          sender_name?: string | null
        }
        Update: {
          created_at?: string
          done?: boolean
          id?: string
          kind?: string
          message?: string
          sender_name?: string | null
        }
        Relationships: []
      }
      council_members: {
        Row: {
          class_group: string
          created_at: string
          id: string
          name: string
          role_title: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          class_group?: string
          created_at?: string
          id?: string
          name: string
          role_title?: string
          sort_order?: number
        }
        Update: {
          class_group?: string
          created_at?: string
          id?: string
          name?: string
          role_title?: string
          sort_order?: number
        }
        Relationships: []
      }
      editor_invites: {
        Row: {
          username: string
        }
        ComputedFields: never
        Insert: {
          username: string
        }
        Update: {
          username?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          description: string
          id: string
          location: string
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          location?: string
          starts_at: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          location?: string
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      inbox_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
          subject?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
          subject?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          author_name: string
          body: string
          category: string
          color: string
          created_at: string
          created_by: string | null
          id: string
          pinned: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          body?: string
          category?: string
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          pinned?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          body?: string
          category?: string
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          pinned?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          lpr_confirmed: boolean
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          email?: string | null
          id: string
          lpr_confirmed?: boolean
          username?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          lpr_confirmed?: boolean
          username?: string | null
        }
        Relationships: []
      }
      protocols: {
        Row: {
          absent: string[]
          created_at: string
          created_by: string | null
          id: string
          meeting_date: string
          notes: string
          roles: NonNullable<Json>
          title: string
          topics: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          absent?: string[]
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_date?: string
          notes?: string
          roles?: NonNullable<Json>
          title?: string
          topics?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          absent?: string[]
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_date?: string
          notes?: string
          roles?: NonNullable<Json>
          title?: string
          topics?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      staff_chat_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: []
      }
      user_bans: {
        Row: {
          banned_by: string | null
          created_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned_by?: string | null
          created_at?: string
          reason?: string
          user_id: string
        }
        Update: {
          banned_by?: string | null
          created_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_feature_permissions: {
        Row: {
          enabled: boolean
          feature: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          enabled: boolean
          feature: string
          user_id: string
        }
        Update: {
          enabled?: boolean
          feature?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_feature_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "internal_directory"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_feature_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      internal_directory: {
        Row: {
          display_name: string | null
          internal_email: string | null
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          display_name?: string | null
          internal_email?: never
          user_id?: string | null
          username?: string | null
        }
        Update: {
          display_name?: string | null
          internal_email?: never
          user_id?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_candidates: { Args: Record<PropertyKey, never>; Returns: string[] }
      can_edit: { Args: { _user_id: string }; Returns: boolean }
      can_post: { Args: { _user_id: string }; Returns: boolean }
      confirm_admin: { Args: { _target: string }; Returns: undefined }
      get_internal_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          internal_email: string
          user_id: string
          username: string
        }[]
      }
      get_user_features: { Args: { _user_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_user_feature: {
        Args: { _feature: string; _user_id: string }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_banned: { Args: { _user_id: string }; Returns: boolean }
      is_lpr: { Args: { _user_id: string }; Returns: boolean }
      is_primary_admin: { Args: { _user_id: string }; Returns: boolean }
      set_admin_role: {
        Args: { _enabled: boolean; _target: string }
        Returns: undefined
      }
      set_user_feature: {
        Args: { _enabled: boolean; _feature: string; _target: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "rat" | "admin"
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
      app_role: ["rat", "admin"],
    },
  },
} as const
