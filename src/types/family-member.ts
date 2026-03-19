export type ContactRole =
  | "emergency_contact"
  | "healthcare_proxy"
  | "receives_updates"
  | "trusted_finances";

export interface FamilyMember {
  id: string;
  user_id: string;
  email: string;
  name: string | null;
  relationship: string | null;
  phone: string | null;
  roles: ContactRole[] | null;
  notes: string | null;
  created_at: string;
}
