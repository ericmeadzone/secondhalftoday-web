/**
 * Build an iCalendar (.ics) file string for one event.
 * Opening the file (or downloading and opening) will add the event to Outlook/calendar.
 */
function formatIcsUtc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z?$/, "Z");
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function buildIcsEvent(options: {
  title: string;
  start: string; // ISO date-time
  durationMinutes?: number;
  location?: string;
  description?: string;
}): string {
  const start = new Date(options.start);
  const durationMinutes = options.durationMinutes ?? 60;
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  const now = new Date();
  const uid = `${formatIcsUtc(now)}-${Math.random().toString(36).slice(2, 10)}@secondhalftoday`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Second Half Today//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatIcsUtc(now)}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${icsEscape(options.title)}`,
    ...(options.location ? [`LOCATION:${icsEscape(options.location)}`] : []),
    ...(options.description ? [`DESCRIPTION:${icsEscape(options.description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

/**
 * Trigger download of an ICS file so the user can open it in Outlook/calendar.
 */
export function downloadIcs(icsContent: string, filename = "appointment.ics"): void {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
