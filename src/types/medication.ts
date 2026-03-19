export type MedicationFrequency =
  | "Once daily"
  | "Twice daily"
  | "Three times daily"
  | "Every other day"
  | "Weekly"
  | "As needed"
  | "Other";

export interface Medication {
  id: string;
  user_id: string;
  name: string;
  dosage: string | null;
  frequency: MedicationFrequency | null;
  prescribing_doctor: string | null;
  pharmacy: string | null;
  refill_due_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
