export const MODULES = [
  {
    id: "day",
    title: "My Day",
    description: "Appointments, tasks, and reminders",
    href: "/day",
    icon: "Calendar",
  },
  {
    id: "home",
    title: "My Home",
    description: "Bills, maintenance, and home responsibilities",
    href: "/home",
    icon: "Home",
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
