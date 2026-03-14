export interface Appointment {
  id: string;
  user_id: string;
  title: string;
  date: string;
  time: string | null;
  location: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
