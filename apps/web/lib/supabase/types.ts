export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string;
          full_name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      memberships: {
        Row: {
          id: string;
          user_id: string;
          company_id: string;
          role: "owner" | "admin" | "member";
          status: "active" | "invited" | "disabled";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          company_id: string;
          role?: "owner" | "admin" | "member";
          status?: "active" | "invited" | "disabled";
          created_at?: string;
        };
        Update: {
          role?: "owner" | "admin" | "member";
          status?: "active" | "invited" | "disabled";
        };
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          company_id: string;
          user_id: string | null;
          action: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          user_id?: string | null;
          action: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          metadata?: Json;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          company_id: string;
          uploaded_by: string | null;
          title: string;
          original_file_name: string;
          file_type: "pdf" | "docx" | "txt";
          file_size: number | null;
          storage_path: string;
          status: "uploaded" | "processing" | "processed" | "failed";
          extracted_text: string | null;
          extraction_error: string | null;
          processing_started_at: string | null;
          processed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          uploaded_by?: string | null;
          title: string;
          original_file_name: string;
          file_type: "pdf" | "docx" | "txt";
          file_size?: number | null;
          storage_path: string;
          status?: "uploaded" | "processing" | "processed" | "failed";
          extracted_text?: string | null;
          extraction_error?: string | null;
          processing_started_at?: string | null;
          processed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          status?: "uploaded" | "processing" | "processed" | "failed";
          extracted_text?: string | null;
          extraction_error?: string | null;
          processing_started_at?: string | null;
          processed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      document_chunks: {
        Row: {
          id: string;
          document_id: string;
          company_id: string;
          chunk_index: number;
          content: string;
          character_count: number;
          estimated_token_count: number;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          company_id: string;
          chunk_index: number;
          content: string;
          character_count: number;
          estimated_token_count: number;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      document_embeddings: {
        Row: {
          id: string;
          chunk_id: string;
          company_id: string;
          embedding: number[];
          embedding_model: string;
          embedding_dimension: number;
          embedding_version: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          chunk_id: string;
          company_id: string;
          embedding: number[];
          embedding_model: string;
          embedding_dimension: number;
          embedding_version?: number;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      knowledge_entries: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          category: string;
          department: string | null;
          content: string;
          source_type: "capture";
          status: "draft" | "generated" | "published";
          template_id: string;
          answers: Json;
          published_document_id: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          category: string;
          department?: string | null;
          content?: string;
          source_type?: "capture";
          status?: "draft" | "generated" | "published";
          template_id: string;
          answers?: Json;
          published_document_id?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          category?: string;
          department?: string | null;
          content?: string;
          status?: "draft" | "generated" | "published";
          answers?: Json;
          published_document_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_initial_workspace: {
        Args: {
          p_full_name: string;
          p_company_name: string;
          p_company_slug: string;
        };
        Returns: {
          company_id: string;
          company_name: string;
          membership_id: string;
        }[];
      };
      search_document_chunks: {
        Args: {
          p_company_id: string;
          p_query_embedding: number[];
          p_match_count?: number;
        };
        Returns: {
          chunk_id: string;
          document_id: string;
          document_title: string;
          chunk_index: number;
          similarity_score: number;
          content: string;
          metadata: Json;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
