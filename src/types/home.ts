export type HomeProjectCategory = "bill" | "maintenance" | "document" | "other";

export interface HomeProject {
  id: string;
  user_id: string;
  name: string;
  category: HomeProjectCategory;
  due_date: string | null;
  notes: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}
