export type DocumentCategory =
  | "legal_estate"
  | "property"
  | "insurance"
  | "financial"
  | "medical"
  | "vehicle"
  | "access_accounts"
  | "other";

export interface DocumentRecord {
  id: string;
  user_id: string;
  name: string;
  category: DocumentCategory;
  storage_location: string;
  who_has_copy: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
