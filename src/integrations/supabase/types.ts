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
      alunos: {
        Row: {
          altura: number
          consentimento_lgpd: boolean
          created_at: string
          id: string
          idade: number
          nivel: string
          nome: string
          peso: number
          prioridade: boolean
          sexo: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          altura: number
          consentimento_lgpd?: boolean
          created_at?: string
          id: string
          idade: number
          nivel: string
          nome: string
          peso: number
          prioridade?: boolean
          sexo: string
          whatsapp?: string | null
        }
        Update: {
          altura?: number
          consentimento_lgpd?: boolean
          created_at?: string
          id?: string
          idade?: number
          nivel?: string
          nome?: string
          peso?: number
          prioridade?: boolean
          sexo?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      exercicios: {
        Row: {
          contraindicado_para: string[]
          grupo: string
          id: string
          nivel_min: number
          nome: string
          padrao: string | null
          regiao_trabalhada: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          contraindicado_para?: string[]
          grupo: string
          id: string
          nivel_min?: number
          nome: string
          padrao?: string | null
          regiao_trabalhada: string
          tipo: string
        }
        Update: {
          contraindicado_para?: string[]
          grupo?: string
          id?: string
          nivel_min?: number
          nome?: string
          padrao?: string | null
          regiao_trabalhada?: string
          tipo?: string
        }
        Relationships: []
      }
      respostas_questionario: {
        Row: {
          aluno_id: string
          condicao_outra: string | null
          condicoes_saude: string[]
          created_at: string
          deficiencia_descricao: string | null
          dor_movimento: string | null
          frequencia: string
          id: string
          lesao_outra: string | null
          objetivo: string
          regioes_lesao: string[]
          tem_deficiencia: boolean
          tem_lesao: boolean
          tempo_treino: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          condicao_outra?: string | null
          condicoes_saude?: string[]
          created_at?: string
          deficiencia_descricao?: string | null
          dor_movimento?: string | null
          frequencia: string
          id?: string
          lesao_outra?: string | null
          objetivo: string
          regioes_lesao?: string[]
          tem_deficiencia?: boolean
          tem_lesao?: boolean
          tempo_treino: string
        }
        Update: {
          aluno_id?: string
          condicao_outra?: string | null
          condicoes_saude?: string[]
          created_at?: string
          deficiencia_descricao?: string | null
          dor_movimento?: string | null
          frequencia?: string
          id?: string
          lesao_outra?: string | null
          objetivo?: string
          regioes_lesao?: string[]
          tem_deficiencia?: boolean
          tem_lesao?: boolean
          tempo_treino?: string
        }
        Relationships: [
          {
            foreignKeyName: "respostas_questionario_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
      treinos_provisorios: {
        Row: {
          aluno_id: string
          created_at: string
          id: string
          modo_conservador: boolean
          nivel: string
          objetivo: string
          treino: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          created_at?: string
          id?: string
          modo_conservador?: boolean
          nivel: string
          objetivo: string
          treino: NonNullable<Json>
        }
        Update: {
          aluno_id?: string
          created_at?: string
          id?: string
          modo_conservador?: boolean
          nivel?: string
          objetivo?: string
          treino?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "treinos_provisorios_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aluno_recente: { Args: { _aluno_id: string }; Returns: boolean }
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
    Enums: {},
  },
} as const
