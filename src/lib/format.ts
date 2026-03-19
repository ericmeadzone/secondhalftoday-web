import { format, formatDistanceToNow, parseISO, startOfDay, endOfDay, isWithinInterval } from "date-fns";

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "MMM d, yyyy");
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "MMM d, yyyy 'at' h:mm a");
}

export function formatStartsAt(isoString: string): string {
  const d = parseISO(isoString);
  return format(d, "EEEE, MMM d 'at' h:mm a");
}

export function formatStartsAtShort(isoString: string): string {
  const d = parseISO(isoString);
  return format(d, "MMM d, h:mm a");
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function splitTodayUpcoming<T extends { starts_at: string }>(
  items: T[],
  date: Date = new Date()
): { today: T[]; upcoming: T[] } {
  const todayStart = startOfDay(date);
  const todayEnd = endOfDay(date);
  const today: T[] = [];
  const upcoming: T[] = [];
  for (const item of items) {
    const d = parseISO(item.starts_at);
    if (isWithinInterval(d, { start: todayStart, end: todayEnd })) {
      today.push(item);
    } else if (d > todayEnd) {
      upcoming.push(item);
    }
  }
  return { today, upcoming };
}

export function formatTime(time: string): string {
  // Accept "14:30" or "2:30 PM" and normalize
  if (time.includes(" ")) return time;
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const h = hours % 12 || 12;
  return `${h}:${minutes.toString().padStart(2, "0")} ${period}`;
}
