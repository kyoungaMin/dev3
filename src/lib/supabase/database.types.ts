// Supabase CLI로 자동 생성하는 것을 권장합니다:
// npx supabase gen types typescript --project-id bvowxbpqtfpkkxkzsumf > src/lib/supabase/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      prescriptions: {
        Row: {
          id: string
          rep_code: string
          modern_disease: string | null
          indication: string | null
          disease_content: string | null
          prescription_modern: string | null
          ingredients: string | null
          preparation: string | null
          dosage: string | null
          created_at: string
        }
        Insert: {
          id?: string
          rep_code: string
          modern_disease?: string | null
          indication?: string | null
          disease_content?: string | null
          prescription_modern?: string | null
          ingredients?: string | null
          preparation?: string | null
          dosage?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          rep_code?: string
          modern_disease?: string | null
          indication?: string | null
          disease_content?: string | null
          prescription_modern?: string | null
          ingredients?: string | null
          preparation?: string | null
          dosage?: string | null
          created_at?: string
        }
      }
      search_logs: {
        Row: {
          id: string
          user_id: string | null
          query: string
          matched_code: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          query: string
          matched_code?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          query?: string
          matched_code?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
