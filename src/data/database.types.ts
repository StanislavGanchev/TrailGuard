export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      checkpoints: {
        Row: {
          distance_m: number;
          id: string;
          is_finish: boolean;
          join_code: string;
          lat: number;
          lng: number;
          name: string;
          order_index: number;
          race_id: string;
        };
        ComputedFields: never;
        Insert: {
          distance_m: number;
          id?: string;
          is_finish?: boolean;
          join_code?: string;
          lat: number;
          lng: number;
          name: string;
          order_index: number;
          race_id: string;
        };
        Update: {
          distance_m?: number;
          id?: string;
          is_finish?: boolean;
          join_code?: string;
          lat?: number;
          lng?: number;
          name?: string;
          order_index?: number;
          race_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'checkpoints_race_id_fkey';
            columns: ['race_id'];
            isOneToOne: false;
            referencedRelation: 'races';
            referencedColumns: ['id'];
          },
        ];
      };
      participants: {
        Row: {
          bib: number;
          emergency_phone: string | null;
          full_name: string;
          id: string;
          race_id: string;
        };
        ComputedFields: never;
        Insert: {
          bib: number;
          emergency_phone?: string | null;
          full_name: string;
          id?: string;
          race_id: string;
        };
        Update: {
          bib?: number;
          emergency_phone?: string | null;
          full_name?: string;
          id?: string;
          race_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'participants_race_id_fkey';
            columns: ['race_id'];
            isOneToOne: false;
            referencedRelation: 'races';
            referencedColumns: ['id'];
          },
        ];
      };
      passages: {
        Row: {
          bib: number;
          checkpoint_id: string;
          created_by: string;
          id: string;
          kind: Database['public']['Enums']['passage_kind'];
          race_id: string;
          received_at: string;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          bib: number;
          checkpoint_id: string;
          created_by?: string;
          id: string;
          kind?: Database['public']['Enums']['passage_kind'];
          race_id: string;
          received_at?: string;
          recorded_at: string;
        };
        Update: {
          bib?: number;
          checkpoint_id?: string;
          created_by?: string;
          id?: string;
          kind?: Database['public']['Enums']['passage_kind'];
          race_id?: string;
          received_at?: string;
          recorded_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'passages_checkpoint_id_fkey';
            columns: ['checkpoint_id'];
            isOneToOne: false;
            referencedRelation: 'checkpoints';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'passages_checkpoint_id_fkey';
            columns: ['checkpoint_id'];
            isOneToOne: false;
            referencedRelation: 'runner_status';
            referencedColumns: ['last_checkpoint_id'];
          },
          {
            foreignKeyName: 'passages_race_id_fkey';
            columns: ['race_id'];
            isOneToOne: false;
            referencedRelation: 'races';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string;
          id: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
        };
        Relationships: [];
      };
      races: {
        Row: {
          ascent_m: number;
          created_at: string;
          distance_m: number;
          id: string;
          name: string;
          owner_id: string;
          race_date: string;
          route: NonNullable<Json>;
          status: Database['public']['Enums']['race_status'];
        };
        ComputedFields: never;
        Insert: {
          ascent_m: number;
          created_at?: string;
          distance_m: number;
          id?: string;
          name: string;
          owner_id?: string;
          race_date?: string;
          route: NonNullable<Json>;
          status?: Database['public']['Enums']['race_status'];
        };
        Update: {
          ascent_m?: number;
          created_at?: string;
          distance_m?: number;
          id?: string;
          name?: string;
          owner_id?: string;
          race_date?: string;
          route?: NonNullable<Json>;
          status?: Database['public']['Enums']['race_status'];
        };
        Relationships: [
          {
            foreignKeyName: 'races_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      volunteer_sessions: {
        Row: {
          checkpoint_id: string;
          joined_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          checkpoint_id: string;
          joined_at?: string;
          user_id: string;
        };
        Update: {
          checkpoint_id?: string;
          joined_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'volunteer_sessions_checkpoint_id_fkey';
            columns: ['checkpoint_id'];
            isOneToOne: false;
            referencedRelation: 'checkpoints';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'volunteer_sessions_checkpoint_id_fkey';
            columns: ['checkpoint_id'];
            isOneToOne: false;
            referencedRelation: 'runner_status';
            referencedColumns: ['last_checkpoint_id'];
          },
        ];
      };
    };
    Views: {
      runner_status: {
        Row: {
          bib: number;
          emergency_phone: string | null;
          full_name: string;
          last_checkpoint_id: string | null;
          last_checkpoint_name: string | null;
          last_seen_at: string | null;
          race_id: string;
          status: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'participants_race_id_fkey';
            columns: ['race_id'];
            isOneToOne: false;
            referencedRelation: 'races';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Functions: {
      generate_join_code: { Args: Record<PropertyKey, never>; Returns: string };
      is_anonymous: { Args: Record<PropertyKey, never>; Returns: boolean };
      join_checkpoint: {
        Args: { code: string };
        Returns: {
          checkpoint_id: string;
          checkpoint_name: string;
          race_id: string;
          race_name: string;
          race_status: Database['public']['Enums']['race_status'];
        }[];
      };
      owns_race: { Args: { r: string }; Returns: boolean };
      submit_passages: {
        Args: { items: Json };
        Returns: {
          passage_id: string;
          result: string;
        }[];
      };
      volunteer_participants: {
        Args: { p_checkpoint: string };
        Returns: {
          bib: number;
          emergency_phone: string;
          full_name: string;
        }[];
      };
      volunteers_at: { Args: { c: string }; Returns: boolean };
    };
    Enums: {
      passage_kind: 'pass' | 'dnf';
      race_status: 'active' | 'finished';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      passage_kind: ['pass', 'dnf'],
      race_status: ['active', 'finished'],
    },
  },
} as const;
