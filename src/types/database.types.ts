export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  magpie: {
    Tables: {
      cards: {
        Row: {
          id: string;
          deck_id: string;
          front: string;
          back: string;
          due_at: string | null;
          gap: number;
          ease: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          deck_id: string;
          front: string;
          back: string;
          due_at?: string | null;
          gap?: number;
          ease?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          deck_id?: string;
          front?: string;
          back?: string;
          due_at?: string | null;
          gap?: number;
          ease?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cards_deck_id_fkey';
            columns: ['deck_id'];
            isOneToOne: false;
            referencedRelation: 'decks';
            referencedColumns: ['id'];
          },
        ];
      };
      decks: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          is_shared: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          name: string;
          is_shared?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          is_shared?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      copy_shared: {
        Args: { deck: string };
        Returns: string;
      };
      fill_demo: {
        Args: { language: string };
        Returns: undefined;
      };
      get_shared: {
        Args: { deck: string };
        Returns: Json;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
