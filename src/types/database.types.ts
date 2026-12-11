/**
 * Dedicated Supabase database type definitions.
 * Replace with generated types once the database schema is finalized:
 * npx supabase gen types typescript --project-id <project-id> > src/types/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
