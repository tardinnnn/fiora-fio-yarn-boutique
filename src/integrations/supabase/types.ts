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
      collections: {
        Row: {
          created_at: string
          description: string
          emoji: string
          id: string
          image_url: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          emoji?: string
          id?: string
          image_url?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string
          emoji?: string
          id?: string
          image_url?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          id: string
          kind: string
          usage_limit: number | null
          used_count: number
          valid_until: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          id?: string
          kind?: string
          usage_limit?: number | null
          used_count?: number
          valid_until?: string | null
          value: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          id?: string
          kind?: string
          usage_limit?: number | null
          used_count?: number
          valid_until?: string | null
          value?: number
        }
        Relationships: []
      }
      custom_requests: {
        Row: {
          admin_notes: string
          color: string
          contact: string
          created_at: string
          deadline: string
          email: string
          id: string
          images: string[]
          name: string
          payment_url: string | null
          quote_value: number | null
          reference: string
          size: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          color?: string
          contact: string
          created_at?: string
          deadline?: string
          email?: string
          id?: string
          images?: string[]
          name: string
          payment_url?: string | null
          quote_value?: number | null
          reference: string
          size?: string
          status?: string
        }
        Update: {
          admin_notes?: string
          color?: string
          contact?: string
          created_at?: string
          deadline?: string
          email?: string
          id?: string
          images?: string[]
          name?: string
          payment_url?: string | null
          quote_value?: number | null
          reference?: string
          size?: string
          status?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          availability: string
          id: string
          image: string
          name: string
          options: NonNullable<Json>
          order_id: string
          product_id: string | null
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          availability: string
          id?: string
          image?: string
          name: string
          options?: NonNullable<Json>
          order_id: string
          product_id?: string | null
          quantity: number
          unit_price: number
        }
        Update: {
          availability?: string
          id?: string
          image?: string
          name?: string
          options?: NonNullable<Json>
          order_id?: string
          product_id?: string | null
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          access_token: string
          address: NonNullable<Json>
          city: string
          coupon_code: string | null
          cpf: string
          created_at: string
          discount: number
          email: string
          has_custom_items: boolean
          id: string
          mp_payment_id: string | null
          mp_preference_id: string | null
          name: string
          notes: string
          number: number
          payment_method: string
          phone: string
          shipping_cost: number
          shipping_method: string
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          tracking_code: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          address?: NonNullable<Json>
          city?: string
          coupon_code?: string | null
          cpf?: string
          created_at?: string
          discount?: number
          email?: string
          has_custom_items?: boolean
          id?: string
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          name: string
          notes?: string
          number?: number
          payment_method?: string
          phone?: string
          shipping_cost?: number
          shipping_method: string
          status?: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          tracking_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          access_token?: string
          address?: NonNullable<Json>
          city?: string
          coupon_code?: string | null
          cpf?: string
          created_at?: string
          discount?: number
          email?: string
          has_custom_items?: boolean
          id?: string
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          name?: string
          notes?: string
          number?: number
          payment_method?: string
          phone?: string
          shipping_cost?: number
          shipping_method?: string
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          total?: number
          tracking_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          availability: string
          category: string
          collection_id: string | null
          created_at: string
          description: string
          featured: boolean
          id: string
          images: string[]
          materials: string
          name: string
          options: NonNullable<Json>
          price: number
          production_days: string
          promo_price: number | null
          size_cm: string
          slug: string
          sold_count: number
          stock: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          availability?: string
          category?: string
          collection_id?: string | null
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          images?: string[]
          materials?: string
          name: string
          options?: NonNullable<Json>
          price: number
          production_days?: string
          promo_price?: number | null
          size_cm?: string
          slug: string
          sold_count?: number
          stock?: number
        }
        Update: {
          active?: boolean
          availability?: string
          category?: string
          collection_id?: string | null
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          images?: string[]
          materials?: string
          name?: string
          options?: NonNullable<Json>
          price?: number
          production_days?: string
          promo_price?: number | null
          size_cm?: string
          slug?: string
          sold_count?: number
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          addresses: NonNullable<Json>
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          addresses?: NonNullable<Json>
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
        }
        Update: {
          addresses?: NonNullable<Json>
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          agenda_open: boolean
          free_shipping_threshold: number
          id: number
          origin_cep: string
          promo_banner: string
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          agenda_open?: boolean
          free_shipping_threshold?: number
          id?: number
          origin_cep?: string
          promo_banner?: string
          updated_at?: string
          whatsapp?: string
        }
        Update: {
          agenda_open?: boolean
          free_shipping_threshold?: number
          id?: number
          origin_cep?: string
          promo_banner?: string
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      wishlists: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      order_status:
        | "aguardando_pagamento"
        | "pagamento_confirmado"
        | "em_producao"
        | "pronto"
        | "enviado"
        | "entregue"
        | "cancelado"
        | "enviado_whatsapp"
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
      app_role: ["admin", "user"],
      order_status: [
        "aguardando_pagamento",
        "pagamento_confirmado",
        "em_producao",
        "pronto",
        "enviado",
        "entregue",
        "cancelado",
        "enviado_whatsapp",
      ],
    },
  },
} as const
