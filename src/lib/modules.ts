export const MODULES = [
  {
    id: "day",
    title: "My Day",
    description: "Appointments, tasks, and reminders",
    href: "/day",
    icon: "Calendar",
  },
  {
    id: "medications",
    title: "My Medications",
    description: "Track medications, dosages, and refills",
    href: "/medications",
    icon: "Pill",
  },
  {
    id: "home",
    title: "My Home",
    description: "Bills, maintenance, and home responsibilities",
    href: "/home",
    icon: "Home",
  },
  {
    id: "documents",
    title: "My Documents",
    description: "Record where important documents are stored",
    href: "/documents",
    icon: "Folder",
  },
  {
    id: "scam-shield",
    title: "Scam Shield",
    description: "Check if something might be a scam",
    href: "/scam-shield",
    icon: "Shield",
  },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];
