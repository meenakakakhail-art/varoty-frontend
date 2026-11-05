export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      orders: {
        Row: {
          id: string
          order_number: string
          created_at: string
          full_name: string
          phone: string
          address: string
          province: string
          city: string
          nearby_sign: string
          email: string | null
          coupon_code: string | null
          notes: string | null
          items: Json
          subtotal: number
          cod_fee: number
          total: number
          status: string
        }
        Insert: {
          id?: string
          order_number: string
          created_at?: string
          full_name: string
          phone: string
          address: string
          province: string
          city: string
          nearby_sign: string
          email?: string | null
          coupon_code?: string | null
          notes?: string | null
          items: Json
          subtotal: number
          cod_fee?: number
          total: number
          status?: string
        }
        Update: {
          id?: string
          order_number?: string
          created_at?: string
          full_name?: string
          phone?: string
          address?: string
          province?: string
          city?: string
          nearby_sign?: string
          email?: string | null
          coupon_code?: string | null
          notes?: string | null
          items?: Json
          subtotal?: number
          cod_fee?: number
          total?: number
          status?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          id: string
          code: string
          discount_type: "percentage" | "fixed" | string
          discount_value: number
          min_purchase_amount: number | null
          expiry_date: string | null
          usage_limit: number | null
          times_used: number | null
          is_active: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          code: string
          discount_type: "percentage" | "fixed" | string
          discount_value: number
          min_purchase_amount?: number | null
          expiry_date?: string | null
          usage_limit?: number | null
          times_used?: number | null
          is_active?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          code?: string
          discount_type?: "percentage" | "fixed" | string
          discount_value?: number
          min_purchase_amount?: number | null
          expiry_date?: string | null
          usage_limit?: number | null
          times_used?: number | null
          is_active?: boolean | null
          created_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          user_id: string
          role: "admin" | "customer" | string
          email: string | null
          full_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role?: "admin" | "customer" | string
          email?: string | null
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: "admin" | "customer" | string
          email?: string | null
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          id: string
          slug: string
          name: string
          family: string | null
          category: "Fragrance" | "Collection" | "Limited" | string
          gender: "men" | "women" | "unisex" | string | null
          concentration: string | null
          tagline: string | null
          description: string | null
          story: string | null
          ingredients: string | null
          how_to_wear: string | null
          price: number
          compare_at: number | null
          cost_price: number | null
          image_url: string | null
          gallery: Json | null
          sizes: Json | null
          notes: Json | null
          best_seller: boolean | null
          new_arrival: boolean | null
          sold_out: boolean | null
          stock: number | null
          status: "active" | "draft" | "archived" | string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          family?: string | null
          category?: "Fragrance" | "Collection" | "Limited" | string
          gender?: "men" | "women" | "unisex" | string | null
          concentration?: string | null
          tagline?: string | null
          description?: string | null
          story?: string | null
          ingredients?: string | null
          how_to_wear?: string | null
          price?: number
          compare_at?: number | null
          cost_price?: number | null
          image_url?: string | null
          gallery?: Json | null
          sizes?: Json | null
          notes?: Json | null
          best_seller?: boolean | null
          new_arrival?: boolean | null
          sold_out?: boolean | null
          stock?: number | null
          status?: "active" | "draft" | "archived" | string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          family?: string | null
          category?: "Fragrance" | "Collection" | "Limited" | string
          gender?: "men" | "women" | "unisex" | string | null
          concentration?: string | null
          tagline?: string | null
          description?: string | null
          story?: string | null
          ingredients?: string | null
          how_to_wear?: string | null
          price?: number
          compare_at?: number | null
          cost_price?: number | null
          image_url?: string | null
          gallery?: Json | null
          sizes?: Json | null
          notes?: Json | null
          best_seller?: boolean | null
          new_arrival?: boolean | null
          sold_out?: boolean | null
          stock?: number | null
          status?: "active" | "draft" | "archived" | string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      financial_categories: {
        Row: {
          id: string
          name: string
          type: "income" | "expense" | string
          is_system: boolean
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: "income" | "expense" | string
          is_system?: boolean
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: "income" | "expense" | string
          is_system?: boolean
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          id: string
          type: "income" | "expense" | string
          category_id: string | null
          amount: number
          payment_method: string
          transaction_date: string
          reference_id: string | null
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          type: "income" | "expense" | string
          category_id?: string | null
          amount: number
          payment_method?: string
          transaction_date?: string
          reference_id?: string | null
          notes?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          type?: "income" | "expense" | string
          category_id?: string | null
          amount?: number
          payment_method?: string
          transaction_date?: string
          reference_id?: string | null
          notes?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          }
        ]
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
