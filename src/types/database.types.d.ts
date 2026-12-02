export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          auth_user_id: string | null;
          name: string;
          email: string;
          is_simulated: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id?: string | null;
          name: string;
          email: string;
          is_simulated?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          auth_user_id?: string | null;
          name?: string;
          email?: string;
          is_simulated?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      point_events: {
        Row: {
          id: string;
          user_id: string;
          points: number;
          event_type:
            | "registration"
            | "login"
            | "activity"
            | "bonus"
            | "deduction"
            | "reversal";
          idempotency_key: string | null;
          occurred_at: string;
          metadata: Json;
        };
        Insert: {
          id?: string;
          user_id: string;
          points: number;
          event_type:
            | "registration"
            | "login"
            | "activity"
            | "bonus"
            | "deduction"
            | "reversal";
          idempotency_key?: string | null;
          occurred_at?: string;
          metadata?: Json;
        };
        Update: {
          id?: string;
          user_id?: string;
          points?: number;
          event_type?:
            | "registration"
            | "login"
            | "activity"
            | "bonus"
            | "deduction"
            | "reversal";
          idempotency_key?: string | null;
          occurred_at?: string;
          metadata?: Json;
        };
        Relationships: [];
      };
      leaderboard_snapshots: {
        Row: {
          id: string;
          period_type: "daily" | "weekly" | "monthly";
          period_start: string;
          period_end: string;
          generated_at: string;
        };
        Insert: {
          id?: string;
          period_type: "daily" | "weekly" | "monthly";
          period_start: string;
          period_end: string;
          generated_at?: string;
        };
        Update: {
          id?: string;
          period_type?: "daily" | "weekly" | "monthly";
          period_start?: string;
          period_end?: string;
          generated_at?: string;
        };
        Relationships: [];
      };
      leaderboard_entries: {
        Row: {
          id: string;
          snapshot_id: string;
          user_id: string;
          rank: number;
          points: number;
        };
        Insert: {
          id?: string;
          snapshot_id: string;
          user_id: string;
          rank: number;
          points: number;
        };
        Update: {
          id?: string;
          snapshot_id?: string;
          user_id?: string;
          rank?: number;
          points?: number;
        };
        Relationships: [];
      };
      cron_job_logs: {
        Row: {
          id: string;
          job_name: string;
          status: "running" | "completed" | "failed";
          started_at: string;
          completed_at: string | null;
          processed_count: number;
          error: string | null;
        };
        Insert: {
          id?: string;
          job_name: string;
          status: "running" | "completed" | "failed";
          started_at?: string;
          completed_at?: string | null;
          processed_count?: number;
          error?: string | null;
        };
        Update: {
          id?: string;
          job_name?: string;
          status?: "running" | "completed" | "failed";
          started_at?: string;
          completed_at?: string | null;
          processed_count?: number;
          error?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
