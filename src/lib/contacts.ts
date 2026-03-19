import type { FamilyMember } from "@/types/family-member";

export function getPreferredShareContacts(contacts: FamilyMember[]): FamilyMember[] {
  const receivesUpdates = contacts.filter((contact) =>
    Array.isArray(contact.roles) ? contact.roles.includes("receives_updates") : false
  );
  return receivesUpdates.length > 0 ? receivesUpdates : contacts;
}
