export interface Appointment {
  id: string;
  user_id: string;
  title: string;
  starts_at: string;
  location: string | null;
  notes: string | null;
  repeat_notes: string | null;
  created_at: string;
  updated_at: string;
}
